import { createClient } from '@/lib/supabase/server'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { TicketFormDialog } from './ticket-form-dialog'

type Ticket = {
  id: string; title: string; status: string | null; priority: string | null
  scope: string | null; created_at: string
  clients: { name: string } | null
  projects: { name: string } | null
  contacts: { name: string } | null
}

const KANBAN_COLS = ['Nouveau', 'En cours', 'À tester', 'Terminé', 'Annulé']

export default async function TicketsPage() {
  const supabase = createClient()
  const { data } = await supabase
    .from('tickets')
    .select('*, clients:client_id(name), projects:project_id(name), contacts:contact_id(name)')
    .order('created_at', { ascending: false })

  const tickets = (data ?? []) as unknown as Ticket[]

  const byStatus: Record<string, Ticket[]> = Object.fromEntries(KANBAN_COLS.map(s => [s, []]))
  tickets.forEach(t => {
    const key = t.status ?? 'Nouveau'
    if (byStatus[key]) byStatus[key].push(t)
    else byStatus['Nouveau'].push(t)
  })

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Tickets"
        subtitle={`${tickets.length} ticket${tickets.length > 1 ? 's' : ''}`}
        action={<TicketFormDialog />}
      />

      {tickets.length === 0 ? (
        <EmptyState message="Aucun ticket pour le moment." />
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {KANBAN_COLS.map(status => (
            <div key={status} className="glass-strong rounded-2xl p-4 min-w-[260px] flex-shrink-0">
              <div className="flex items-center justify-between mb-3">
                <h3 className="heading-section text-[14px]">{status}</h3>
                <span className="badge-glass bg-[var(--glass-bg)] border border-[var(--glass-border)] text-[var(--text-tertiary)]">
                  {byStatus[status].length}
                </span>
              </div>
              <div className="space-y-2">
                {byStatus[status].map(ticket => (
                  <div key={ticket.id} className="glass-card glass-wet p-3">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="text-[var(--text-primary)] text-[13px] font-medium leading-snug">{ticket.title}</span>
                      <StatusBadge status={ticket.priority} />
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {ticket.clients && (
                        <span className="text-[11px] text-[var(--text-tertiary)]">{ticket.clients.name}</span>
                      )}
                      {ticket.projects && (
                        <span className="text-[11px] text-[var(--text-tertiary)]">· {ticket.projects.name}</span>
                      )}
                    </div>
                    {ticket.scope && (
                      <span className="badge-glass bg-[var(--accent-blue)] border border-[rgba(0,122,255,0.15)] text-[rgba(0,122,255,0.8)] text-[10px] mt-2">
                        {ticket.scope}
                      </span>
                    )}
                  </div>
                ))}
                {byStatus[status].length === 0 && (
                  <p className="text-[var(--text-tertiary)] text-xs text-center py-6">Vide</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
