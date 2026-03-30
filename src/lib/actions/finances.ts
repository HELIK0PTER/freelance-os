'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const FinanceSchema = z.object({
  project_id: z.string().uuid().optional(),
  client_id: z.string().uuid().optional(),
  type: z.string().optional(),
  amount: z.coerce.number().min(0, 'Le montant doit être positif'),
  status: z.string().optional(),
  issued_at: z.string().optional(),
  paid_at: z.string().optional(),
})

export async function getFinances() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('finances')
    .select('*, clients(id, name), projects(id, name)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function createFinanceAction(formData: FormData) {
  const raw = Object.fromEntries(formData)
  const parsed = FinanceSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('finances').insert(parsed.data)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/finances')
  return { success: true }
}

export async function updateFinanceAction(id: string, formData: FormData) {
  const raw = Object.fromEntries(formData)
  const parsed = FinanceSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('finances').update(parsed.data).eq('id', id)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/finances')
  return { success: true }
}

export async function deleteFinanceAction(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('finances').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/developper/finances')
  return { success: true }
}
