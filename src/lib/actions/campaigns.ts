'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const CampaignSchema = z.object({
  name: z.string().min(1, 'Le nom est requis'),
  type: z.enum([
    'cold-email', 'cold-call', 'linkedin', 'malt',
    'reseau-social', 'evenement', 'salon', 'referral',
    'site-web', 'other',
  ]).optional(),
  category: z.enum(['passive', 'semi-passive', 'active']).optional(),
  status: z.string().optional(),
  target_count: z.string().optional().transform((v) => (v ? parseInt(v, 10) : null)),
  wave_number: z.string().optional().transform((v) => (v ? parseInt(v, 10) : null)),
  notes: z.string().optional(),
  success_method: z.string().optional(),
})

export async function getCampaign(id: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('campaigns')
    .select('*, prospects(id, name, email, company, status, estimated_budget, follow_up_date, created_at), campaign_actions(*)')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

export async function getCampaigns() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('campaigns')
    .select('*, prospects(id, status)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function createCampaignAction(formData: FormData): Promise<{ error?: Record<string, unknown>; success?: boolean }> {
  const raw = Object.fromEntries(formData)
  const parsed = CampaignSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('campaigns').insert({
    ...parsed.data,
    status: parsed.data.status ?? 'Planifiée',
    category: parsed.data.category ?? 'active',
    notes: parsed.data.notes || null,
    success_method: parsed.data.success_method || null,
  })
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/crm/prospection/recherche')
  return { success: true }
}

export async function updateCampaignAction(id: string, formData: FormData): Promise<{ error?: Record<string, unknown>; success?: boolean }> {
  const raw = Object.fromEntries(formData)
  const parsed = CampaignSchema.partial().safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const updateData: Record<string, unknown> = {}
  if (parsed.data.notes !== undefined) updateData.notes = parsed.data.notes || null
  if (parsed.data.success_method !== undefined) updateData.success_method = parsed.data.success_method || null
  if (parsed.data.status !== undefined) updateData.status = parsed.data.status

  const { error } = await supabase.from('campaigns').update(updateData).eq('id', id)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/crm/prospection/recherche')
  revalidatePath(`/developper/crm/prospection/recherche/${id}`)
  return { success: true }
}

export async function updateCampaignStatusAction(id: string, status: string) {
  const supabase = createClient()
  const { error } = await supabase.from('campaigns').update({ status }).eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/developper/crm/prospection/recherche')
  return { success: true }
}

export async function deleteCampaignAction(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('campaigns').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/developper/crm/prospection/recherche')
  return { success: true }
}

/**
 * Récupère les méthodes gagnantes des campagnes réussies.
 * Filtre les campagnes avec success_method rempli et au moins 1 prospect gagné.
 */
export async function getSuccessfulMethods() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('campaigns')
    .select('id, name, type, category, success_method, prospects(id, status)')
    .not('success_method', 'is', null)
    .order('created_at', { ascending: false })
  if (error) throw error

  return (data ?? [])
    .map((c) => {
      const prospects = (c.prospects ?? []) as { id: string; status: string | null }[]
      const wonCount = prospects.filter((p) => p.status === 'Gagné').length
      const totalCount = prospects.length
      const conversionRate = totalCount > 0 ? Math.round((wonCount / totalCount) * 100) : 0
      return {
        id: c.id,
        name: c.name,
        type: c.type,
        category: c.category,
        success_method: c.success_method,
        wonCount,
        totalCount,
        conversionRate,
      }
    })
    .filter((c) => c.wonCount > 0)
    .sort((a, b) => b.conversionRate - a.conversionRate)
}
