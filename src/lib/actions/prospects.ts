'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { sendNewLeadEmail } from '@/lib/email/resend'

const ProspectSchema = z.object({
  name: z.string().min(1, 'Le nom est requis'),
  email: z.string().email('Email invalide').optional().or(z.literal('')),
  company: z.string().optional(),
  source: z.string().optional(),
  status: z.string().optional(),
  estimated_budget: z.string().optional(),
  notes: z.string().optional(),
  follow_up_date: z.string().optional(),
  campaign_id: z.string().uuid('ID campagne invalide').optional().or(z.literal('')),
})

export async function getProspect(id: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('prospects')
    .select('*, campaigns(id, name, type)')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

export async function getProspects() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('prospects')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function createProspectAction(formData: FormData): Promise<{ error?: Record<string, unknown>; success?: boolean }> {
  const raw = Object.fromEntries(formData)
  const parsed = ProspectSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const insertData = {
    ...parsed.data,
    campaign_id: parsed.data.campaign_id || null,
  }
  const { error } = await supabase.from('prospects').insert(insertData)
  if (error) return { error: { _form: [error.message] } }

  // Fire-and-forget: notify admin of new lead
  sendNewLeadEmail({
    name: parsed.data.name,
    email: parsed.data.email || null,
    company: parsed.data.company || null,
    notes: parsed.data.notes || null,
    estimated_budget: parsed.data.estimated_budget || null,
  }).catch(() => null)

  revalidatePath('/developper/crm/prospection')
  revalidatePath('/developper/crm/prospection/recherche')
  revalidatePath('/developper/prospection')
  return { success: true }
}

export async function updateProspectAction(id: string, formData: FormData) {
  const raw = Object.fromEntries(formData)
  const parsed = ProspectSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('prospects').update(parsed.data).eq('id', id)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/crm/prospection')
  revalidatePath('/developper/prospection')
  return { success: true }
}

export async function updateProspectStatusAction(id: string, status: string) {
  const supabase = createClient()
  const { error } = await supabase.from('prospects').update({ status }).eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/developper/crm/prospection')
  revalidatePath('/developper/crm')
  revalidatePath('/developper/prospection')
  return { success: true }
}

// ---------------------------------------------------------------------------
// Semi-automatic conversion: Prospect → Entreprise + Client + Contact
// ---------------------------------------------------------------------------

const ConversionSchema = z.object({
  prospect_id: z.string().uuid(),
  // Entreprise
  entreprise_mode: z.enum(['new', 'existing']),
  entreprise_id: z.string().uuid().optional().or(z.literal('')),
  entreprise_name: z.string().optional(),
  entreprise_type: z.string().optional(),
  entreprise_website: z.string().optional(),
  entreprise_email: z.string().email().optional().or(z.literal('')),
  // Contact
  contact_first_name: z.string().min(1, 'Le prénom est requis'),
  contact_last_name: z.string().optional(),
  contact_email: z.string().email('Email invalide').optional().or(z.literal('')),
  contact_phone: z.string().optional(),
  contact_role: z.string().optional(),
  // Client
  client_name: z.string().min(1, 'Le nom du client est requis'),
  client_status: z.string().optional(),
  client_notes: z.string().optional(),
  // Optional project
  create_project: z.string().optional(),
  project_name: z.string().optional(),
  project_type: z.string().optional(),
  project_budget: z.string().optional(),
})

export async function convertProspectAction(formData: FormData): Promise<{ error?: Record<string, unknown>; success?: boolean; clientId?: string }> {
  const raw = Object.fromEntries(formData)
  const parsed = ConversionSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const d = parsed.data
  const supabase = createClient()

  // 1. Entreprise
  let entrepriseId: string | null = null
  if (d.entreprise_mode === 'new' && d.entreprise_name) {
    const { data: ent, error: entErr } = await supabase
      .from('entreprises')
      .insert({
        name: d.entreprise_name,
        type: d.entreprise_type || null,
        website: d.entreprise_website || null,
        email: d.entreprise_email || null,
      })
      .select('id')
      .single()
    if (entErr) return { error: { _form: [entErr.message] } }
    entrepriseId = ent.id
  } else if (d.entreprise_mode === 'existing' && d.entreprise_id) {
    entrepriseId = d.entreprise_id
  }

  // 2. Client
  const { data: client, error: clientErr } = await supabase
    .from('clients')
    .insert({
      name: d.client_name,
      status: d.client_status || 'Client Actif',
      entreprise_id: entrepriseId,
      notes: d.client_notes || null,
    })
    .select('id')
    .single()
  if (clientErr) return { error: { _form: [clientErr.message] } }

  // 3. Contact
  if (d.contact_first_name) {
    const contactData: Record<string, unknown> = {
      client_id: client.id,
      first_name: d.contact_first_name,
      last_name: d.contact_last_name || null,
      email: d.contact_email || `noemail-${Date.now()}@placeholder.local`,
      phone: d.contact_phone || null,
      role: d.contact_role || null,
    }
    const { error: contactErr } = await supabase.from('contacts').insert(contactData)
    if (contactErr) return { error: { _form: [contactErr.message] } }
  }

  // 4. Optional project
  if (d.create_project === 'on' && d.project_name) {
    await supabase.from('projects').insert({
      name: d.project_name,
      client_id: client.id,
      type: d.project_type || 'custom',
      budget: d.project_budget ? parseFloat(d.project_budget) : null,
      status: 'Pourparlers',
      bucket: 'active',
    })
  }

  // 5. Update prospect
  await supabase
    .from('prospects')
    .update({
      status: 'Gagné',
      converted_to_client_id: client.id,
    })
    .eq('id', d.prospect_id)

  revalidatePath('/developper/crm/prospection')
  revalidatePath('/developper/crm/clients')
  revalidatePath('/developper/crm/entreprises')
  revalidatePath('/developper/crm/contacts')
  revalidatePath('/developper/crm')
  return { success: true, clientId: client.id }
}

export async function deleteProspectAction(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('prospects').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/developper/crm/prospection')
  revalidatePath('/developper/prospection')
  return { success: true }
}
