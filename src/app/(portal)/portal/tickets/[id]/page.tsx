import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'

type TicketDetail = {
  id: string
  title: string
  description: string | null
  status: string | null
  priority: string | null
  scope: string | null
  created_at: string
  projects: { name: string } | null
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default async function PortalTicketDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('tickets')
    .select('*, projects:project_id(name)')
    .eq('id', params.id)
    .single()

  if (error || !data) {
    notFound()
  }

  const ticket = data as unknown as TicketDetail

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title={ticket.title} backHref="/portal/tickets" />

      <div className="glass-card p-6 space-y-5">
        <div className="flex flex-wrap gap-3">
          <div>
            <span className="label-muted block mb-1">Statut</span>
            <StatusBadge status={ticket.status} />
          </div>
          <div>
            <span className="label-muted block mb-1">Priorité</span>
            <StatusBadge status={ticket.priority} />
          </div>
          {ticket.scope && (
            <div>
              <span className="label-muted block mb-1">Périmètre</span>
              <span className="badge-glass bg-[var(--accent-blue)] border border-[rgba(0,122,255,0.15)] text-[rgba(0,122,255,0.8)]">
                {ticket.scope}
              </span>
            </div>
          )}
        </div>

        {ticket.projects && (
          <div>
            <span className="label-muted block mb-1">Projet</span>
            <p className="text-[var(--text-primary)] text-[14px]">
              {ticket.projects.name}
            </p>
          </div>
        )}

        {ticket.description && (
          <div>
            <span className="label-muted block mb-1.5">Description</span>
            <div className="glass-strong rounded-xl p-4">
              <p className="text-[var(--text-secondary)] text-[14px] leading-relaxed whitespace-pre-wrap">
                {ticket.description}
              </p>
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-[rgba(0,0,0,0.05)]">
          <span className="text-[var(--text-tertiary)] text-[12px]">
            Créé le {formatDate(ticket.created_at)}
          </span>
        </div>
      </div>
    </div>
  )
}
