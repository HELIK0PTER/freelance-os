'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const LeadRequestSchema = z.object({
  contact_name: z.string().min(1, 'Le nom est requis'),
  email: z.string().email('Email invalide'),
  company: z.string().optional(),
  project_type: z.string().optional(),
  description: z.string().optional(),
  budget_range: z.string().optional(),
  timeline: z.string().optional(),
  reference_links: z.string().optional(),
})

export async function createLeadRequestAction(formData: FormData) {
  const raw = Object.fromEntries(formData)
  const parsed = LeadRequestSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()

  // Insert lead request
  const { error: reqError } = await supabase.from('lead_requests').insert(parsed.data)
  if (reqError) return { error: { _form: [reqError.message] } }

  // Auto-create prospect
  await supabase.from('prospects').insert({
    name: parsed.data.contact_name,
    email: parsed.data.email,
    company: parsed.data.company,
    status: 'Nouveau lead',
    estimated_budget: parsed.data.budget_range,
    notes: parsed.data.description,
  })

  revalidatePath('/developper/crm/prospection')
  revalidatePath('/developper/prospection')
  return { success: true }
}
