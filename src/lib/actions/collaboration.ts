'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const CollaborationSchema = z.object({
  project_id: z.string().uuid(),
  user_id: z.string().uuid(),
  role: z.string().default('collaborator'),
  commission_rate: z.coerce.number().min(0).max(100).optional().nullable(),
})

export async function getCollaborations(projectId?: string) {
  const supabase = createClient()
  let query = supabase
    .from('collaborations')
    .select('*, projects(id, name, status, budget), profiles:user_id(id, full_name, email, avatar_url)')
    .order('created_at', { ascending: false })

  if (projectId) query = query.eq('project_id', projectId)

  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function createCollaborationAction(formData: FormData) {
  const raw = Object.fromEntries(formData)
  const parsed = CollaborationSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()

  // Mark project as collaborative
  await supabase
    .from('projects')
    .update({ is_collaborative: true })
    .eq('id', parsed.data.project_id)

  const { error } = await supabase.from('collaborations').insert(parsed.data)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/marketplace')
  revalidatePath(`/developper/projects/${parsed.data.project_id}`)
  return { success: true }
}

export async function deleteCollaborationAction(id: string, projectId: string) {
  const supabase = createClient()
  const { error } = await supabase.from('collaborations').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/developper/marketplace')
  revalidatePath(`/developper/projects/${projectId}`)
  return { success: true }
}
