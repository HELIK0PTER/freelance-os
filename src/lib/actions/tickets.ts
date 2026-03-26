'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const TicketSchema = z.object({
  title: z.string().min(1, 'Le titre est requis'),
  description: z.string().optional(),
  status: z.string().optional(),
  priority: z.string().optional(),
  scope: z.string().optional(),
  client_id: z.string().uuid().optional(),
  project_id: z.string().uuid().optional(),
  contact_id: z.string().uuid().optional(),
})

export async function getTickets() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('tickets')
    .select('*, clients(id, name), projects(id, name), contacts(id, name)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function getTicket(id: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('tickets')
    .select('*, clients(id, name), projects(id, name), contacts(id, name, email)')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

export async function createTicketAction(formData: FormData) {
  const raw = Object.fromEntries(formData)
  const parsed = TicketSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('tickets').insert(parsed.data)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/tickets')
  return { success: true }
}

export async function updateTicketAction(id: string, formData: FormData) {
  const raw = Object.fromEntries(formData)
  const parsed = TicketSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('tickets').update(parsed.data).eq('id', id)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/tickets')
  return { success: true }
}

export async function updateTicketStatusAction(id: string, status: string) {
  const supabase = createClient()
  const { error } = await supabase.from('tickets').update({ status }).eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/tickets')
  return { success: true }
}

export async function deleteTicketAction(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('tickets').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/tickets')
  return { success: true }
}
