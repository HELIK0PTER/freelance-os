'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const ClientSchema = z.object({
  name: z.string().min(1, 'Le nom est requis'),
  status: z.string().optional(),
  type: z.string().optional(),
  entreprise_id: z.string().uuid().optional().or(z.literal('')),
  company_email: z.string().email('Email Invalide').optional().or(z.literal('')),
  communication_link: z.string().optional(),
  last_contact_date: z.string().optional(),
  website: z.string().optional(),
  preferred_network: z.string().optional(),
  notes: z.string().optional(),
})

export async function getClients() {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('clients')
    .select(`
      *,
      entreprises(id, name),
      contacts(id),
      projects(id, name, status, budget),
      finances(amount, status)
    `)
    .order('created_at', { ascending: false })
  if (error) throw error

  return data ?? []
}

export async function getClient(id: string) {
  const supabase = createClient()

  const { data: client, error } = await supabase
    .from('clients')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error

  const [contactsRes, projectsRes, financesRes] = await Promise.all([
    supabase.from('contacts').select('*').eq('client_id', id),
    supabase.from('projects').select('*').eq('client_id', id),
    supabase.from('finances').select('*').eq('client_id', id),
  ])

  const projectIds = (projectsRes.data ?? []).map((p) => p.id)
  const [ticketsRes, tasksRes] = projectIds.length > 0
    ? await Promise.all([
        supabase.from('tickets').select('id, project_id').in('project_id', projectIds),
        supabase.from('tasks').select('id, project_id').in('project_id', projectIds),
      ])
    : [{ data: [] }, { data: [] }]

  const ticketsByProject = (ticketsRes.data ?? []).reduce<Record<string, { id: string }[]>>((acc, t) => {
    const pid = (t as { project_id: string }).project_id
    if (!acc[pid]) acc[pid] = []
    acc[pid].push({ id: t.id })
    return acc
  }, {})

  const tasksByProject = (tasksRes.data ?? []).reduce<Record<string, { id: string }[]>>((acc, t) => {
    const pid = (t as { project_id: string }).project_id
    if (!acc[pid]) acc[pid] = []
    acc[pid].push({ id: t.id })
    return acc
  }, {})

  return {
    ...client,
    contacts: contactsRes.data ?? [],
    projects: (projectsRes.data ?? []).map((p) => ({
      ...p,
      tickets: ticketsByProject[p.id] ?? [],
      tasks: tasksByProject[p.id] ?? [],
    })),
    finances: financesRes.data ?? [],
  }
}

export async function createClientAction(formData: FormData): Promise<{ error?: Record<string, unknown>; success?: boolean }> {
  const raw = Object.fromEntries(formData)
  const parsed = ClientSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const insertData = {
    ...parsed.data,
    entreprise_id: parsed.data.entreprise_id || null,
    company_email: parsed.data.company_email || null,
  }
  const { error } = await supabase.from('clients').insert(insertData)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/crm')
  return { success: true }
}

export async function updateClientAction(id: string, formData: FormData): Promise<{ error?: Record<string, unknown>; success?: boolean }> {
  const raw = Object.fromEntries(formData)
  const parsed = ClientSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const updateData = {
    ...parsed.data,
    entreprise_id: parsed.data.entreprise_id || null,
    company_email: parsed.data.company_email || null,
  }
  const { error } = await supabase.from('clients').update(updateData).eq('id', id)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/crm')
  revalidatePath(`/developper/crm/clients/${id}`)
  return { success: true }
}

export async function deleteClientAction(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('clients').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/developper/crm')
  return { success: true }
}

// ---------------------------------------------------------------------------
// Duplicate detection & merge
// ---------------------------------------------------------------------------

/** Levenshtein distance between two strings */
function levenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))
  for (let i = 0; i <= m; i++) dp[i][0] = i
  for (let j = 0; j <= n; j++) dp[0][j] = j
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    }
  }
  return dp[m][n]
}

const LEGAL_SUFFIXES = /\b(sarl|sas|sa|sasu|eurl|sci|snc|inc|ltd|gmbh|llc|corp|corporation|company|co|group|groupe)\b/gi

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(LEGAL_SUFFIXES, '')
    .replace(/[^a-z0-9àâäéèêëïîôùûüÿçœæ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractDomain(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    const u = url.startsWith('http') ? url : `https://${url}`
    return new URL(u).hostname.replace(/^www\./, '').toLowerCase()
  } catch {
    return null
  }
}

function extractEmailDomain(email: string | null | undefined): string | null {
  if (!email) return null
  const parts = email.split('@')
  return parts.length === 2 ? parts[1].toLowerCase() : null
}

export type DuplicateCandidate = {
  clientA: { id: string; name: string; status: string | null; type: string | null }
  clientB: { id: string; name: string; status: string | null; type: string | null }
  reasons: string[]
}

export async function getDuplicateCandidates(): Promise<DuplicateCandidate[]> {
  const supabase = createClient()

  const { data: clients } = await supabase
    .from('clients')
    .select('id, name, status, type, company_email, website')
    .order('name')

  if (!clients || clients.length < 2) return []

  const { data: ignores } = await supabase
    .from('duplicate_ignores')
    .select('client_a_id, client_b_id')

  const ignoredPairs = new Set(
    (ignores ?? []).map((ig) => {
      const sorted = [ig.client_a_id, ig.client_b_id].sort()
      return `${sorted[0]}|${sorted[1]}`
    })
  )

  const duplicates: DuplicateCandidate[] = []

  for (let i = 0; i < clients.length; i++) {
    for (let j = i + 1; j < clients.length; j++) {
      const a = clients[i]
      const b = clients[j]

      const sortedIds = [a.id, b.id].sort()
      const pairKey = `${sortedIds[0]}|${sortedIds[1]}`
      if (ignoredPairs.has(pairKey)) continue

      const reasons: string[] = []

      // Name similarity
      const normA = normalizeName(a.name)
      const normB = normalizeName(b.name)
      if (normA && normB) {
        const maxLen = Math.max(normA.length, normB.length)
        if (maxLen > 0) {
          const dist = levenshtein(normA, normB)
          const similarity = 1 - dist / maxLen
          if (similarity >= 0.7) {
            reasons.push('Nom similaire')
          } else if (normA.includes(normB) || normB.includes(normA)) {
            reasons.push('Nom similaire')
          }
        }
      }

      // Email domain match
      const domainA = extractEmailDomain(a.company_email)
      const domainB = extractEmailDomain(b.company_email)
      if (domainA && domainB && domainA === domainB) {
        reasons.push('Même domaine email')
      }

      // Website domain match
      const siteA = extractDomain(a.website)
      const siteB = extractDomain(b.website)
      if (siteA && siteB && siteA === siteB) {
        reasons.push('Même site web')
      }

      if (reasons.length > 0) {
        duplicates.push({
          clientA: { id: a.id, name: a.name, status: a.status, type: a.type },
          clientB: { id: b.id, name: b.name, status: b.status, type: b.type },
          reasons,
        })
      }
    }
  }

  return duplicates
}

export async function mergeClientsAction(
  sourceId: string,
  targetId: string
): Promise<{ error?: string; success?: boolean }> {
  if (sourceId === targetId) return { error: 'Impossible de fusionner un client avec lui-même' }

  const supabase = createClient()

  // 1. Move contacts
  await supabase.from('contacts').update({ client_id: targetId }).eq('client_id', sourceId)
  // 2. Move projects
  await supabase.from('projects').update({ client_id: targetId }).eq('client_id', sourceId)
  // 3. Move finances
  await supabase.from('finances').update({ client_id: targetId }).eq('client_id', sourceId)
  // 4. Move tickets
  await supabase.from('tickets').update({ client_id: targetId }).eq('client_id', sourceId)

  // 5. Merge metadata — fill empty fields in target with source values
  const { data: source } = await supabase.from('clients').select('*').eq('id', sourceId).single()
  const { data: target } = await supabase.from('clients').select('*').eq('id', targetId).single()

  if (source && target) {
    const updates: Record<string, unknown> = {}
    const fillable = [
      'type', 'company_email', 'website', 'preferred_network',
      'communication_link', 'last_contact_date',
    ] as const

    for (const field of fillable) {
      if (!target[field] && source[field]) {
        updates[field] = source[field]
      }
    }

    // Concatenate notes
    if (source.notes) {
      updates.notes = target.notes
        ? `${target.notes}\n\n--- Fusionné depuis "${source.name}" ---\n${source.notes}`
        : source.notes
    }

    if (Object.keys(updates).length > 0) {
      await supabase.from('clients').update(updates).eq('id', targetId)
    }
  }

  // 6. Delete source client
  const { error } = await supabase.from('clients').delete().eq('id', sourceId)
  if (error) return { error: error.message }

  // 7. Clean up duplicate_ignores referencing the deleted client
  await supabase
    .from('duplicate_ignores')
    .delete()
    .or(`client_a_id.eq.${sourceId},client_b_id.eq.${sourceId}`)

  revalidatePath('/developper/crm')
  revalidatePath(`/developper/crm/clients/${targetId}`)
  return { success: true }
}

export async function ignoreDuplicateAction(
  clientAId: string,
  clientBId: string
): Promise<{ error?: string; success?: boolean }> {
  const supabase = createClient()

  // Always store smaller UUID first
  const sorted = [clientAId, clientBId].sort()

  const { error } = await supabase.from('duplicate_ignores').insert({
    client_a_id: sorted[0],
    client_b_id: sorted[1],
  })

  if (error) {
    if (error.code === '23505') return { success: true } // Already ignored
    return { error: error.message }
  }

  revalidatePath('/developper/crm/clients')
  return { success: true }
}

/** Get all clients for merge selection (lightweight) */
export async function getClientsForMerge() {
  const supabase = createClient()
  const { data } = await supabase
    .from('clients')
    .select('id, name, status, type, contacts(id), projects(id), finances(id)')
    .order('name')
  return data ?? []
}
