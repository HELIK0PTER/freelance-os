'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const ClientSchema = z.object({
  name: z.string().min(1, 'Le nom est requis'),
  status: z.string().optional(),
  type: z.string().optional(),
  company_email: z.string().email('Email Invalide').optional().or(z.literal('')),
  communication_link: z.string().optional(),
  last_contact_date: z.string().optional(),
  website: z.string().optional(),
  preferred_network: z.string().optional(),
  notes: z.string().optional(),
})

export async function getClients() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('clients')
    .select('*, contacts(id, name, email), projects(id, name, status, budget), finances(amount, status)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function getClient(id: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('clients')
    .select('*, contacts(*), projects(*, tickets(id), tasks(id)), finances(*)')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

export async function createClientAction(formData: FormData): Promise<{ error?: Record<string, unknown>; success?: boolean }> {
  const raw = Object.fromEntries(formData)
  const parsed = ClientSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('clients').insert(parsed.data)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/crm')
  return { success: true }
}

export async function updateClientAction(id: string, formData: FormData): Promise<{ error?: Record<string, unknown>; success?: boolean }> {
  const raw = Object.fromEntries(formData)
  const parsed = ClientSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('clients').update(parsed.data).eq('id', id)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/crm')
  revalidatePath(`/crm/${id}`)
  return { success: true }
}

export async function deleteClientAction(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('clients').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/crm')
  return { success: true }
}
