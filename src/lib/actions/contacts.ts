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

export async function getContacts() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('contacts')
    .select('*, clients(id, name)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function createContactAction(formData: FormData): Promise<{ error?: Record<string, unknown>; success?: boolean }> {
  const raw = Object.fromEntries(formData)
  const parsed = ContactSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('contacts').insert(parsed.data)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/contacts')
  revalidatePath('/crm')
  return { success: true }
}

export async function updateContactAction(id: string, formData: FormData): Promise<{ error?: Record<string, unknown>; success?: boolean }> {
  const raw = Object.fromEntries(formData)
  const parsed = ContactSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('contacts').update(parsed.data).eq('id', id)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/contacts')
  return { success: true }
}

export async function deleteContactAction(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('contacts').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/contacts')
  revalidatePath('/crm')
  return { success: true }
}
