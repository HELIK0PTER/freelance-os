'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

// ─── Types ───────────────────────────────────────────────────────────────────

type ActionResult = { success: true } | { error: Record<string, string[]> }
type ActionResultStr = { success: true } | { error: string }

// ─── Schemas ─────────────────────────────────────────────────────────────────

const CollaborationOfferSchema = z.object({
  title: z.string().min(1, 'Le titre est requis'),
  description: z.string().min(1, 'La description est requise'),
  offer_type: z.enum(['cession', 'recherche_partenaire', 'projet_collaboratif']),
  budget_range: z.string().optional().default(''),
  skills_needed: z.string().optional().default(''), // comma-separated, parsed to array
  project_id: z.string().uuid().optional().or(z.literal('')),
  duration_estimate: z.string().optional().default(''),
  remote_ok: z.coerce.boolean().optional().default(true),
  commission_rate: z.coerce.number().min(0).max(50).optional(),
})

const ApplicationSchema = z.object({
  offer_id: z.string().uuid(),
  message: z.string().optional().default(''),
})

// ─── Offer queries ───────────────────────────────────────────────────────────

export type OfferFilters = {
  offer_type?: string
  status?: string
  skill?: string
}

export async function getMarketplaceOffers(filters?: OfferFilters) {
  const supabase = createClient()
  let query = supabase
    .from('marketplace_offers')
    .select('*, profiles:created_by(id, full_name, email, avatar_url), projects:project_id(id, name, status, budget), offer_applications(id)')
    .order('created_at', { ascending: false })

  if (filters?.offer_type && filters.offer_type !== 'all') {
    query = query.eq('offer_type', filters.offer_type)
  }
  if (filters?.status) {
    query = query.eq('status', filters.status)
  }
  if (filters?.skill) {
    query = query.contains('skills_needed', [filters.skill])
  }

  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function getOfferById(id: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('marketplace_offers')
    .select('*, profiles:created_by(id, full_name, email, avatar_url), projects:project_id(id, name, status, budget, billing_type, client_id, clients(name))')
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

// ─── Offer mutations ─────────────────────────────────────────────────────────

export async function createCollaborationOfferAction(formData: FormData): Promise<ActionResult> {
  const supabase = createClient()
  const user = (await supabase.auth.getUser()).data.user
  if (!user) return { error: { _form: ['Non authentifié.'] } }

  const raw = Object.fromEntries(formData)
  const parsed = CollaborationOfferSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const { skills_needed, project_id, commission_rate, ...rest } = parsed.data

  // Parse skills from comma-separated string to array
  const skillsArray = skills_needed
    ? skills_needed.split(',').map((s) => s.trim()).filter(Boolean)
    : []

  const insertData = {
    ...rest,
    skills_needed: skillsArray,
    project_id: project_id || null,
    created_by: user.id,
    commission_rate: commission_rate ?? null,
    status: 'Disponible' as const,
  }

  const { error: offerErr } = await supabase
    .from('marketplace_offers')
    .insert(insertData)

  if (offerErr) return { error: { _form: [offerErr.message] } }

  // If cession type with project, mark project as collaborative
  if (rest.offer_type === 'cession' && project_id) {
    await supabase.from('projects').update({
      is_collaborative: true,
      owner_id: user.id,
    }).eq('id', project_id)

    // Pre-create placeholder collaboration with commission rate
    if (commission_rate) {
      await supabase.from('collaborations').insert({
        project_id,
        user_id: null,
        role: 'lead_receiver',
        commission_rate,
      })
    }
  }

  // If projet_collaboratif, mark project as collaborative
  if (rest.offer_type === 'projet_collaboratif' && project_id) {
    await supabase.from('projects').update({
      is_collaborative: true,
    }).eq('id', project_id)
  }

  revalidatePath('/developper/marketplace', 'layout')
  return { success: true }
}

export async function updateOfferStatusAction(id: string, status: string): Promise<ActionResultStr> {
  const supabase = createClient()
  const { error } = await supabase.from('marketplace_offers').update({ status }).eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/developper/marketplace', 'layout')
  return { success: true }
}

// Keep legacy action for backwards compat
export async function proposeQuoteCessionAction(formData: FormData) {
  const supabase = createClient()
  const user = (await supabase.auth.getUser()).data.user

  const projectId   = formData.get('project_id') as string
  const title       = formData.get('title') as string
  const budgetRange = formData.get('budget_range') as string | null
  const commission  = formData.get('commission_rate') as string | null

  if (!projectId || !title) return { error: 'Données manquantes.' }

  const { data: offer, error: offerErr } = await supabase
    .from('marketplace_offers')
    .insert({
      title,
      budget_range: budgetRange ?? undefined,
      status: 'Disponible',
      offer_type: 'cession',
      project_id: projectId,
      created_by: user?.id ?? null,
      commission_rate: commission ? parseFloat(commission) : null,
    })
    .select('id')
    .single()

  if (offerErr) return { error: offerErr.message }

  await supabase.from('projects').update({
    is_collaborative: true,
    owner_id: user?.id ?? null,
  }).eq('id', projectId)

  if (commission) {
    await supabase.from('collaborations').insert({
      project_id: projectId,
      user_id: null,
      role: 'lead_receiver',
      commission_rate: parseFloat(commission),
    })
  }

  revalidatePath('/developper/marketplace', 'layout')
  return { success: true, offerId: offer.id }
}

// ─── Application queries ─────────────────────────────────────────────────────

export async function getOfferApplications(offerId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('offer_applications')
    .select('*, profiles:user_id(id, full_name, email, avatar_url)')
    .eq('offer_id', offerId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function getMyApplications() {
  const supabase = createClient()
  const user = (await supabase.auth.getUser()).data.user
  if (!user) return []

  const { data, error } = await supabase
    .from('offer_applications')
    .select('*, marketplace_offers:offer_id(id, title, status, offer_type)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

// ─── Application mutations ───────────────────────────────────────────────────

export async function applyToOfferAction(formData: FormData): Promise<ActionResult> {
  const supabase = createClient()
  const user = (await supabase.auth.getUser()).data.user
  if (!user) return { error: { _form: ['Non authentifié.'] } }

  const raw = Object.fromEntries(formData)
  const parsed = ApplicationSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const { error } = await supabase
    .from('offer_applications')
    .insert({
      offer_id: parsed.data.offer_id,
      user_id: user.id,
      message: parsed.data.message || null,
      status: 'En attente',
    })

  if (error) {
    if (error.code === '23505') {
      return { error: { _form: ['Vous avez déjà candidaté à cette offre.'] } }
    }
    return { error: { _form: [error.message] } }
  }

  revalidatePath('/developper/marketplace', 'layout')
  return { success: true }
}

export async function updateApplicationStatusAction(applicationId: string, status: 'Acceptée' | 'Refusée'): Promise<ActionResultStr> {
  const supabase = createClient()

  // Get application details first
  const { data: app, error: fetchErr } = await supabase
    .from('offer_applications')
    .select('*, marketplace_offers:offer_id(id, project_id, offer_type)')
    .eq('id', applicationId)
    .single()

  if (fetchErr || !app) return { error: 'Candidature introuvable.' }

  // Update the application status
  const { error } = await supabase
    .from('offer_applications')
    .update({ status })
    .eq('id', applicationId)

  if (error) return { error: error.message }

  // If accepted, auto-create a collaboration entry
  if (status === 'Acceptée') {
    const offer = app.marketplace_offers as { id: string; project_id: string | null; offer_type: string } | null
    if (offer?.project_id) {
      await supabase.from('collaborations').insert({
        project_id: offer.project_id,
        user_id: app.user_id,
        role: 'collaborator',
      })

      await supabase.from('projects').update({
        is_collaborative: true,
      }).eq('id', offer.project_id)
    }

    // Close offer if cession type (only one person can take it)
    if (offer?.offer_type === 'cession') {
      await supabase.from('marketplace_offers')
        .update({ status: 'Clôturée' })
        .eq('id', offer.id)
    }
  }

  revalidatePath('/developper/marketplace', 'layout')
  revalidatePath(`/developper/marketplace/${app.offer_id}`)
  return { success: true }
}

// ─── Developer profiles (for profils page) ───────────────────────────────────

export async function getDeveloperProfiles() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select(`
      *,
      collaborations(id, commission_rate, projects(id, name, status)),
      marketplace_offers!marketplace_offers_created_by_fkey(id, title, skills_needed, status, created_at),
      offer_applications(id, status)
    `)
    .in('role', ['admin', 'dev'])
    .order('created_at', { ascending: false })
  if (error) {
    console.error('[getDeveloperProfiles]', error.message, error.code)
    // Fallback: requête sans les joins marketplace en cas d'erreur FK
    const { data: fallback } = await supabase
      .from('profiles')
      .select('*, collaborations(id, commission_rate, projects(id, name, status))')
      .in('role', ['admin', 'dev'])
      .order('created_at', { ascending: false })
    return fallback ?? []
  }
  return data ?? []
}

export async function getDeveloperProfileById(id: string) {
  const supabase = createClient()

  const [profileRes, offersRes, applicationsRes] = await Promise.all([
    supabase
      .from('profiles')
      .select(`
        *,
        collaborations(id, commission_rate, role, created_at, projects(id, name, status, budget, client_id, clients(name)))
      `)
      .eq('id', id)
      .single(),
    supabase
      .from('marketplace_offers')
      .select('id, title, status, offer_type, budget_range, skills_needed, created_at, offer_applications(id)')
      .eq('created_by', id)
      .order('created_at', { ascending: false }),
    supabase
      .from('offer_applications')
      .select('id, status, message, created_at, marketplace_offers:offer_id(id, title, status, offer_type)')
      .eq('user_id', id)
      .order('created_at', { ascending: false }),
  ])

  if (profileRes.error) {
    console.error('[getDeveloperProfileById]', profileRes.error.message)
    return null
  }

  return {
    profile: profileRes.data,
    offers: offersRes.data ?? [],
    applications: applicationsRes.data ?? [],
  }
}
