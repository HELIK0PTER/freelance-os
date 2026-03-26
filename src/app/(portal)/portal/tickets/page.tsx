import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Plus } from 'lucide-react'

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
            <Plus size={16} />
            Nouveau ticket
          </Link>
        }
      />

      {tickets.length === 0 ? (
        <EmptyState message="Vous n'avez aucun ticket pour le moment." />
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[rgba(0,0,0,0.05)]">
                  <th className="label-muted px-4 py-3 font-normal">Titre</th>
                  <th className="label-muted px-4 py-3 font-normal">Statut</th>
                  <th className="label-muted px-4 py-3 font-normal">Priorité</th>
                  <th className="label-muted px-4 py-3 font-normal text-right">Date</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="border-b border-[rgba(0,0,0,0.03)] last:border-b-0 transition-colors hover:bg-[var(--glass-bg-hover)]"
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/portal/tickets/${ticket.id}`}
                        className="text-[var(--text-primary)] text-[14px] font-medium hover:underline"
                      >
                        {ticket.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={ticket.status} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={ticket.priority} />
                    </td>
                    <td className="px-4 py-3 text-right text-[var(--text-tertiary)] text-[13px]">
                      {formatDate(ticket.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
