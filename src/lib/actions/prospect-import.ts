'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const ImportRowSchema = z.object({
  name: z.string().min(1),
  email: z.string().email().optional().or(z.literal('')).or(z.literal(undefined)),
  company: z.string().optional(),
})

const ImportPayloadSchema = z.object({
  campaign_id: z.string().uuid('ID campagne invalide'),
  source: z.string().optional(),
  rows: z.array(ImportRowSchema).min(1, 'Au moins 1 prospect requis').max(500, 'Maximum 500 prospects par import'),
})

export async function importProspectsFromCSV(
  payload: z.infer<typeof ImportPayloadSchema>
): Promise<{ error?: string; success?: boolean; count?: number }> {
  const parsed = ImportPayloadSchema.safeParse(payload)
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? 'Données invalides'
    return { error: firstError }
  }

  const { campaign_id, source, rows } = parsed.data

  const insertRows = rows.map((row) => ({
    name: row.name.trim(),
    email: row.email?.trim() || null,
    company: row.company?.trim() || null,
    source: source || null,
    campaign_id,
    status: 'Nouveau lead',
  }))

  const supabase = createClient()
  const { error } = await supabase.from('prospects').insert(insertRows)
  if (error) return { error: error.message }

  revalidatePath('/developper/crm/prospection')
  revalidatePath('/developper/crm/prospection/recherche')
  return { success: true, count: insertRows.length }
}
