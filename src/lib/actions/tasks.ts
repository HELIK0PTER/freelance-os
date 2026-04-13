'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const TaskSchema = z.object({
  project_id: z.string().uuid(),
  ticket_id: z.string().uuid().optional(),
  name: z.string().min(1, 'Le nom est requis'),
  status: z.string().optional(),
  priority: z.string().optional(),
  estimated_hours: z.coerce.number().optional(),
  real_hours: z.coerce.number().optional(),
  deadline: z.string().optional(),
})

export async function getTasks() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('tasks')
    .select('*, projects(id, name)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function createTaskAction(formData: FormData) {
  const raw = Object.fromEntries(formData)
  const parsed = TaskSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('tasks').insert(parsed.data)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/tasks')
  return { success: true }
}

export async function updateTaskAction(id: string, formData: FormData) {
  const raw = Object.fromEntries(formData)
  const parsed = TaskSchema.partial().safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('tasks').update(parsed.data).eq('id', id)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/tasks')
  return { success: true }
}

export async function updateTaskStatusAction(id: string, status: string) {
  const supabase = createClient()
  const { error } = await supabase.from('tasks').update({ status }).eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/developper/tasks')
  return { success: true }
}

export async function updateTasksOrderAction(orderedIds: string[]) {
  const supabase = createClient()
  await Promise.all(
    orderedIds.map((id, index) =>
      supabase.from('tasks').update({ position: index }).eq('id', id)
    )
  )
  revalidatePath('/developper/tasks')
}

export async function deleteTaskAction(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('tasks').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/developper/tasks')
  return { success: true }
}
