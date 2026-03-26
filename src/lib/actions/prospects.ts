'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const ProspectSchema = z.object({
  name: z.string().min(1, 'Le nom est requis'),
  email: z.string().email('Email invalide').optional().or(z.literal('')),
  company: z.string().optional(),
  source: z.string().optional(),
  status: z.string().optional(),
  estimated_budget: z.string().optional(),
  notes: z.string().optional(),
  follow_up_date: z.string().optional(),
})

export async function getProspects() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('prospects')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function createProspectAction(formData: FormData) {
  const raw = Object.fromEntries(formData)
  const parsed = ProspectSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('prospects').insert(parsed.data)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/prospection')
  return { success: true }
}

export async function updateProspectAction(id: string, formData: FormData) {
  const raw = Object.fromEntries(formData)
  const parsed = ProspectSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('prospects').update(parsed.data).eq('id', id)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/prospection')
  return { success: true }
}

export async function updateProspectStatusAction(id: string, status: string) {
  const supabase = createClient()
  const { error } = await supabase.from('prospects').update({ status }).eq('id', id)
  if (error) return { error: error.message }

  // Auto-create client on "Gagné"
  if (status === 'Gagné') {
    const { data: prospect } = await supabase.from('prospects').select('*').eq('id', id).single()
    if (prospect) {
      await supabase.from('clients').insert({
        name: prospect.company || prospect.name,
        status: 'Client Actif',
        notes: `Converti depuis prospect: ${prospect.name}`,
      })
    }
  }

  revalidatePath('/prospection')
  revalidatePath('/crm')
  return { success: true }
}

export async function deleteProspectAction(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('prospects').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/prospection')
  return { success: true }
}
