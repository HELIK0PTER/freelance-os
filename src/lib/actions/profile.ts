'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const ProfileSchema = z.object({
  full_name:  z.string().min(1, 'Le nom est requis'),
  avatar_url: z.string().url('URL invalide').optional().or(z.literal('')),
})

export async function getProfile() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return data
}

export async function updateProfileAction(formData: FormData) {
  const raw = Object.fromEntries(formData)
  const parsed = ProfileSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: { _form: ['Non authentifié'] } }

  const { error } = await supabase
    .from('profiles')
    .update({
      full_name:  parsed.data.full_name,
      avatar_url: parsed.data.avatar_url || null,
    })
    .eq('id', user.id)

  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/profile')
  return { success: true }
}

export async function getProfileStats() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { projects: 0, collaborations: 0, tickets: 0 }

  const [projectsRes, collabsRes, ticketsRes] = await Promise.all([
    supabase.from('projects').select('id', { count: 'exact', head: true }).eq('owner_id', user.id),
    supabase.from('collaborations').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase.from('tickets').select('id', { count: 'exact', head: true }).eq('assigned_to', user.id),
  ])

  return {
    projects:      projectsRes.count ?? 0,
    collaborations: collabsRes.count ?? 0,
    tickets:        ticketsRes.count ?? 0,
  }
}
