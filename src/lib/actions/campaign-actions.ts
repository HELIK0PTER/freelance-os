'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const CampaignActionSchema = z.object({
  campaign_id: z.string().uuid('ID campagne invalide'),
  content: z.string().min(1, 'Le contenu est requis'),
  action_type: z.enum(['note', 'appel', 'email', 'relance', 'rdv', 'autre']).optional(),
})

export async function getCampaignActions(campaignId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('campaign_actions')
    .select('*')
    .eq('campaign_id', campaignId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function createCampaignActionEntry(formData: FormData): Promise<{ error?: Record<string, unknown>; success?: boolean }> {
  const raw = Object.fromEntries(formData)
  const parsed = CampaignActionSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('campaign_actions').insert({
    ...parsed.data,
    action_type: parsed.data.action_type ?? 'note',
  })
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/crm/prospection/recherche')
  revalidatePath(`/developper/crm/prospection/recherche/${parsed.data.campaign_id}`)
  return { success: true }
}

export async function deleteCampaignActionEntry(id: string, campaignId: string) {
  const supabase = createClient()
  const { error } = await supabase.from('campaign_actions').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath(`/developper/crm/prospection/recherche/${campaignId}`)
  return { success: true }
}
