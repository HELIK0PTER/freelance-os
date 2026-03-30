'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const ContactSchema = z.object({
  client_id: z.string().uuid(),
  first_name: z.string().min(1, 'Le prénom est requis'),
  last_name: z.string().optional(),
  email: z.string().email('Email invalide'),
  phone: z.string().optional(),
  role: z.string().optional(),
})

export async function getContact(id: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('contacts')
    .select('*, clients(id, name, type, website), tickets(id, title, status, priority, created_at)')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

export async function getContacts() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('contacts')
    .select('*, clients(id, name)')
    .order('created_at', { ascending: false })
  if (error) throw error

  const contacts = data ?? []

  // Récupère les rôles de profil pour les contacts liés à un compte
  const userIds = contacts.filter(c => c.user_id).map(c => c.user_id as string)
  const profileMap: Record<string, string> = {}

  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, role')
      .in('id', userIds)
    if (profiles) {
      for (const p of profiles) profileMap[p.id] = p.role
    }
  }

  return contacts.map(c => ({
    ...c,
    is_portal_linked: c.user_id !== null,
    profile_role: c.user_id ? (profileMap[c.user_id] ?? null) : null,
  }))
}

export async function createContactAction(formData: FormData): Promise<{ error?: Record<string, unknown>; success?: boolean }> {
  const raw = Object.fromEntries(formData)
  const parsed = ContactSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('contacts').insert(parsed.data)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/contacts')
  revalidatePath('/developper/crm')
  return { success: true }
}

export async function updateContactAction(id: string, formData: FormData): Promise<{ error?: Record<string, unknown>; success?: boolean }> {
  const raw = Object.fromEntries(formData)
  const parsed = ContactSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('contacts').update(parsed.data).eq('id', id)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/contacts')
  return { success: true }
}

export async function deleteContactAction(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('contacts').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/developper/contacts')
  revalidatePath('/developper/crm')
  return { success: true }
}
