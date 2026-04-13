import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { GlassTable } from '@/components/ui/GlassTable'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

type Ticket = {
  id: string
  title: string
  status: string | null
  priority: string | null
  created_at: string
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default async function PortalTicketsPage() {
  const supabase = createClient()
  const { data } = await supabase
    .from('tickets')
    .select('id, title, status, priority, created_at')
    .order('created_at', { ascending: false })

  const tickets = (data ?? []) as Ticket[]

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Mes tickets"
        subtitle={`${tickets.length} ticket${tickets.length !== 1 ? 's' : ''}`}
        action={
          <Link href="/portal/submit" className="btn-glass btn-primary flex items-center gap-2">
            <MaterialIcon name="add" size={16} />
            Nouveau ticket
          </Link>
        }
      />

      {tickets.length === 0 ? (
        <EmptyState message="Vous n'avez aucun ticket pour le moment." />
      ) : (
        <GlassTable
          data={tickets}
          rowKey={(ticket) => ticket.id}
          rowHref={(ticket) => `/portal/tickets/${ticket.id}`}
          columns={[
            {
              key: 'title',
              header: 'Titre',
              render: (ticket) => ticket.title,
            },
            {
              key: 'status',
              header: 'Statut',
              render: (ticket) => <StatusBadge status={ticket.status} />,
            },
            {
              key: 'priority',
              header: 'Priorité',
              render: (ticket) => <StatusBadge status={ticket.priority} />,
            },
            {
              key: 'date',
              header: 'Date',
              className: 'text-right',
              render: (ticket) => (
                <span className="text-[var(--text-tertiary)] text-[13px]">
                  {formatDate(ticket.created_at)}
                </span>
              ),
            },
          ]}
        />
      )}
    </div>
  )
}
