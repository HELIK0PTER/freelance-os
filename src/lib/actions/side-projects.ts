'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const SideProjectSchema = z.object({
  name: z.string().min(1, 'Le nom est requis'),
  type: z.string().optional(),
  niche: z.string().optional(),
  context: z.string().optional(),
  idea: z.string().optional(),
  stack: z.array(z.string()).optional(),
  business_model: z.string().optional(),
  priority: z.string().optional(),
  links: z.any().optional(),
})

export async function getSideProjects() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('side_projects')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function createSideProjectAction(data: Record<string, unknown>) {
  const parsed = SideProjectSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('side_projects').insert(parsed.data)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/side-projects')
  return { success: true }
}

export async function updateSideProjectAction(id: string, data: Record<string, unknown>) {
  const parsed = SideProjectSchema.partial().safeParse(data)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('side_projects').update(parsed.data).eq('id', id)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/side-projects')
  return { success: true }
}

export async function deleteSideProjectAction(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('side_projects').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/developper/side-projects')
  return { success: true }
}
