'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const ProjectSchema = z.object({
  client_id: z.string().uuid().optional().nullable(),
  name: z.string().min(1, 'Le nom du projet est requis'),
  status: z.string().optional(),
  type: z.string().optional(),
  bucket: z.enum(['ideas', 'active', 'archived']).optional(),
  is_saas: z.coerce.boolean().optional(),
  billing_type: z.string().optional(),
  budget: z.coerce.number().optional().nullable(),
  mvp_date: z.string().optional().nullable(),
  mep_date: z.string().optional().nullable(),
})

export async function fetchProjects() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('projects')
    .select(`*, clients:client_id(id, name, type)`)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching projects:', error)
    return []
  }
  return data ?? []
}

export async function fetchProjectsByBucket(bucket: 'ideas' | 'active' | 'archived') {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('projects')
    .select(`*, clients:client_id(id, name, type), tickets(id, status), tasks(id, status)`)
    .eq('bucket', bucket)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching projects by bucket:', error)
    return []
  }
  return data ?? []
}

export async function toggleSaasAction(id: string, is_saas: boolean) {
  const supabase = createClient()
  const { error } = await supabase.from('projects').update({ is_saas }).eq('id', id)
  if (error) return { error: error.message }

  revalidatePath(`/developper/projects/${id}`)
  revalidatePath('/developper/projects', 'layout')
  return { success: true }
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

  revalidatePath('/developper/projects', 'layout')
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

  revalidatePath('/developper/projects', 'layout')
  return { success: true }
}

/**
 * Get active projects for a contact's client.
 * Used in portal to let clients choose which project to attach their ticket to.
 */
export async function getProjectsByContact(contactId: string) {
  const supabase = createClient()

  // 1. Get the contact's client_id
  const { data: contact } = await supabase
    .from('contacts')
    .select('client_id')
    .eq('id', contactId)
    .single()

  if (!contact?.client_id) return []

  // 2. Get active projects for this client
  const { data, error } = await supabase
    .from('projects')
    .select('id, name, bucket, is_saas')
    .eq('client_id', contact.client_id)
    .eq('bucket', 'active')
    .order('name', { ascending: true })

  if (error) {
    console.error('Error fetching projects by contact:', error)
    return []
  }
  return data ?? []
}

/**
 * Get active projects for authenticated portal user.
 * Looks up contact by user_id or email, then returns their client's projects.
 */
export async function getPortalUserProjects() {
  const supabase = createClient()

  // 1. Get authenticated user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  // 2. Find contact (same logic as createPortalTicketAction)
  let contact: { id: string; client_id: string | null } | null = null

  const { data: byUserId } = await supabase
    .from('contacts')
    .select('id, client_id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (byUserId) {
    contact = byUserId
  } else if (user.email) {
    const { data: byEmail } = await supabase
      .from('contacts')
      .select('id, client_id')
      .eq('email', user.email)
      .maybeSingle()
    contact = byEmail ?? null
  }

  if (!contact?.client_id) return []

  // 3. Get active projects for this client
  const { data, error } = await supabase
    .from('projects')
    .select('id, name, is_saas')
    .eq('client_id', contact.client_id)
    .eq('bucket', 'active')
    .order('name', { ascending: true })

  if (error) {
    console.error('Error fetching portal user projects:', error)
    return []
  }
  return data ?? []
}
