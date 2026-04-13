import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { TicketFormPanel } from './ticket-form-panel'
import { TicketsKanban } from './tickets-kanban'

export default async function TicketsPage() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('tickets')
    .select('*, clients:client_id(name), projects:project_id(name), contacts:contact_id(name)')
    .order('position', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) console.error('❌ Tickets query error:', error)

  const tickets = (data ?? []).map((t) => ({
    ...t,
    status: t.status ?? 'Nouveau',
  })) as { id: string; title: string; status: string; priority: string | null; scope: string | null; created_at: string; clients: { name: string } | null; projects: { name: string } | null; contacts: { name: string } | null }[]

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Tickets"
        subtitle={`${tickets.length} ticket${tickets.length > 1 ? 's' : ''}`}
        action={<TicketFormPanel />}
      />

      {tickets.length === 0 ? (
        <EmptyState message="Aucun ticket pour le moment." />
      ) : (
        <TicketsKanban tickets={tickets} />
      )}
    </div>
  )
}
