'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const EntrepriseSchema = z.object({
  name: z.string().min(1, 'Le nom est requis'),
  type: z.enum(['Agence', 'PME', 'TPE/Startup', 'Freelance', 'Particulier', 'Autre']).optional(),
  website: z.string().optional(),
  email: z.string().email('Email invalide').optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
  siret: z.string().optional(),
  notes: z.string().optional(),
})

export async function getEntreprises() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('entreprises')
    .select('*, clients(id)')
    .order('name', { ascending: true })
  if (error) throw error
  return (data ?? []).map((e) => ({
    ...e,
    _clientsCount: Array.isArray(e.clients) ? e.clients.length : 0,
  }))
}

export async function getEntreprise(id: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('entreprises')
    .select('*, clients(id, name, status, type, contacts(id), projects(id))')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

export async function getEntreprisesForSelect() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('entreprises')
    .select('id, name, type')
    .order('name', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function createEntrepriseAction(formData: FormData): Promise<{ error?: Record<string, unknown>; success?: boolean }> {
  const raw = Object.fromEntries(formData)
  const parsed = EntrepriseSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const insertData = {
    ...parsed.data,
    email: parsed.data.email || null,
  }
  const { error } = await supabase.from('entreprises').insert(insertData)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/crm/entreprises')
  revalidatePath('/developper/crm')
  return { success: true }
}

export async function updateEntrepriseAction(id: string, formData: FormData): Promise<{ error?: Record<string, unknown>; success?: boolean }> {
  const raw = Object.fromEntries(formData)
  const parsed = EntrepriseSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const updateData = {
    ...parsed.data,
    email: parsed.data.email || null,
  }
  const { error } = await supabase.from('entreprises').update(updateData).eq('id', id)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/crm/entreprises')
  revalidatePath(`/developper/crm/entreprises/${id}`)
  revalidatePath('/developper/crm')
  return { success: true }
}

export async function deleteEntrepriseAction(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('entreprises').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/developper/crm/entreprises')
  revalidatePath('/developper/crm')
  return { success: true }
}
