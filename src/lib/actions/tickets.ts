'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { sendTicketResolvedEmail } from '@/lib/email/resend'

const TicketSchema = z.object({
  title: z.string().min(1, 'Le titre est requis'),
  description: z.string().optional(),
  status: z.string().optional(),
  priority: z.string().optional(),
  scope: z.string().optional(),
  client_id: z.string().uuid().optional(),
  project_id: z.string().uuid().optional(),
  contact_id: z.string().uuid().optional(),
})

export async function getTickets() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('tickets')
    .select('*, clients(id, name), projects(id, name), contacts(id, name)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function getTicket(id: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('tickets')
    .select('*, clients(id, name), projects(id, name), contacts(id, name, email)')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

export async function createTicketAction(formData: FormData) {
  const raw = Object.fromEntries(formData)
  const parsed = TicketSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('tickets').insert(parsed.data)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/tickets')
  return { success: true }
}

export async function updateTicketAction(id: string, formData: FormData) {
  const raw = Object.fromEntries(formData)
  const parsed = TicketSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const supabase = createClient()
  const { error } = await supabase.from('tickets').update(parsed.data).eq('id', id)
  if (error) return { error: { _form: [error.message] } }

  revalidatePath('/developper/tickets')
  return { success: true }
}

export async function updateTicketsOrderAction(orderedIds: string[]) {
  const supabase = createClient()
  await Promise.all(
    orderedIds.map((id, index) =>
      supabase.from('tickets').update({ position: index }).eq('id', id)
    )
  )
  revalidatePath('/developper/tickets')
}

export async function updateTicketStatusAction(id: string, status: string) {
  const supabase = createClient()
  const { error } = await supabase.from('tickets').update({ status }).eq('id', id)
  if (error) return { error: error.message }

  // Notify the client when their ticket is resolved
  if (status === 'Terminé') {
    const { data: ticket } = await supabase
      .from('tickets')
      .select('title, contacts(name, email), projects(name)')
      .eq('id', id)
      .single()

    const contact = ticket?.contacts as unknown as { name: string; email: string } | null
    const project = ticket?.projects as unknown as { name: string } | null

    if (ticket && contact?.email) {
      sendTicketResolvedEmail({
        title: ticket.title,
        contactEmail: contact.email,
        contactName: contact.name,
        projectName: project?.name ?? null,
      }).catch(() => null)
    }
  }

  revalidatePath('/developper/tickets')
  return { success: true }
}

export async function deleteTicketAction(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('tickets').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/developper/tickets')
  return { success: true }
}

/**
 * Portal-specific ticket creation.
 * - Looks up the contact by authenticated user email.
 * - For SaaS projects: enforces the 5 open tickets quota.
 * - Automatically attaches contact_id and project_id.
 * - project_id is required.
 */
export async function createPortalTicketAction(formData: FormData) {
  const supabase = createClient()

  // 1. Get authenticated user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Non authentifié. Veuillez vous reconnecter.' }

  const title       = formData.get('title') as string
  const description = formData.get('description') as string | null
  const priority    = (formData.get('priority') as string) || 'Moyenne'
  const projectId   = formData.get('project_id') as string | null

  if (!title?.trim()) return { error: 'Le titre est requis.' }
  if (!projectId?.trim()) return { error: 'Veuillez sélectionner un projet.' }

  // 2. Find contact — user_id first (stable after email change), fallback to email
  //    This order matters: a user who changed their email still finds their contact.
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

  // 3. SaaS quota check — if a project is selected and is SaaS
  if (projectId) {
    const { data: project } = await supabase
      .from('projects')
      .select('id, is_saas')
      .eq('id', projectId)
      .single()

    if (project?.is_saas) {
      const OPEN_STATUSES = ['Nouveau', 'En cours', 'À tester']
      const { count } = await supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .eq('project_id', projectId)
        .in('status', OPEN_STATUSES)
        .eq('contact_id', contact?.id ?? '')

      if ((count ?? 0) >= 5) {
        return {
          error: `Quota atteint : vous avez déjà 5 tickets ouverts sur ce projet SaaS. Veuillez en fermer un avant d'en créer un nouveau.`,
          quotaExceeded: true,
        }
      }
    }
  }

  // 4. Insert ticket
  const { error } = await supabase.from('tickets').insert({
    title,
    description: description ?? undefined,
    priority,
    status: 'Nouveau',
    project_id:  projectId ?? undefined,
    contact_id:  contact?.id ?? undefined,
    client_id:   contact?.client_id ?? undefined,
  })

  if (error) return { error: error.message }

  revalidatePath('/portal/tickets')
  revalidatePath('/developper/tickets') // also refresh admin view
  return { success: true }
}

/**
 * Returns the number of open tickets for an authenticated client on a SaaS project.
 * Used by the portal to display quota remaining.
 */
export async function getSaasTicketQuota(projectId: string): Promise<{
  used: number
  max: number
  isSaas: boolean
}> {
  const supabase = createClient()

  const { data: project } = await supabase
    .from('projects')
    .select('is_saas')
    .eq('id', projectId)
    .single()

  if (!project?.is_saas) return { used: 0, max: 5, isSaas: false }

  const OPEN_STATUSES = ['Nouveau', 'En cours', 'À tester']
  const { count } = await supabase
    .from('tickets')
    .select('id', { count: 'exact', head: true })
    .eq('project_id', projectId)
    .in('status', OPEN_STATUSES)

  return { used: count ?? 0, max: 5, isSaas: true }
}
