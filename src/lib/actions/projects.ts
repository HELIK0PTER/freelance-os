'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const ProjectSchema = z.object({
  client_id: z.string().uuid().optional().nullable(),
  name: z.string().min(1, 'Le nom du projet est requis'),
  status: z.string().optional(),
  type: z.string().optional(),
  billing_type: z.string().optional(),
  budget: z.coerce.number().optional().nullable(),
  mvp_date: z.string().optional().nullable(),
  mep_date: z.string().optional().nullable(),
})

export async function fetchProjects() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('projects')
    .select(`
      *,
      clients:client_id(id, name, type)
    `)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching projects:', error)
    return []
  }
  return data ?? []
}

export async function createProjectAction(formData: FormData): Promise<{ error?: Record<string, unknown>; success?: boolean }> {
  const raw = Object.fromEntries(formData)
  
  // Convert empty string to null for certain fields if needed
  const cleanedRaw = {
    ...raw,
    client_id: raw.client_id === '' ? null : raw.client_id,
    budget: raw.budget === '' ? null : raw.budget,
    mvp_date: raw.mvp_date === '' ? null : raw.mvp_date,
    mep_date: raw.mep_date === '' ? null : raw.mep_date,
  }

  const parsed = ProjectSchema.safeParse(cleanedRaw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('projects').insert(parsed.data)

  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/projects', 'layout')
  return { success: true }
}

export async function updateProjectAction(id: string, formData: FormData): Promise<{ error?: Record<string, unknown>; success?: boolean }> {
  const raw = Object.fromEntries(formData)
  
  const cleanedRaw = {
    ...raw,
    client_id: raw.client_id === '' ? null : raw.client_id,
    budget: raw.budget === '' ? null : raw.budget,
    mvp_date: raw.mvp_date === '' ? null : raw.mvp_date,
    mep_date: raw.mep_date === '' ? null : raw.mep_date,
  }

  const parsed = ProjectSchema.safeParse(cleanedRaw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('projects').update(parsed.data).eq('id', id)

  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/projects', 'layout')
  return { success: true }
}
