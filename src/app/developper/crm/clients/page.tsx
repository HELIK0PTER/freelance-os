import { getClients, getDuplicateCandidates } from '@/lib/actions/clients'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { GlassTable } from '@/components/ui/GlassTable'
import { ClientFormPanel } from './client-form-panel'
import { DuplicateBanner } from './duplicate-banner'

export default async function ClientsPage() {
  let clients: Awaited<ReturnType<typeof getClients>> = []
  let duplicates: Awaited<ReturnType<typeof getDuplicateCandidates>> = []
  try {
    ;[clients, duplicates] = await Promise.all([getClients(), getDuplicateCandidates()])
  } catch {
    // Supabase not configured yet
  }

  const totalRevenue = clients.reduce((sum, c) => {
    const paid = (c.finances ?? [])
      .filter((f: { status: string | null }) => f.status === 'Payé')
      .reduce((s: number, f: { amount: number | null }) => s + (Number(f.amount) ?? 0), 0)
    return sum + paid
  }, 0)

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Clients"
        subtitle={`${clients.length} client${clients.length > 1 ? 's' : ''} · ${totalRevenue.toLocaleString('fr-FR')} € de revenus`}
        action={<ClientFormPanel />}
      />

      {/* Duplicate detection banner */}
      {duplicates.length > 0 && <DuplicateBanner duplicates={duplicates} />}

      {clients.length === 0 ? (
        <EmptyState message="Aucun client. Ajoutez votre premier client." />
      ) : (
        <GlassTable
          data={clients}
          rowKey={(client) => client.id}
          rowHref={(client) => `/developper/crm/clients/${client.id}`}
          columns={[
            {
              key: 'name',
              header: 'Nom',
              render: (client) => client.name,
            },
            {
              key: 'status',
              header: 'Statut',
              render: (client) => <StatusBadge status={client.status} />,
            },
            {
              key: 'contacts',
              header: 'Contacts',
              render: (client) => (
                <span className="text-[var(--text-secondary)]">
                  {(client.contacts ?? []).length}
                </span>
              ),
            },
            {
              key: 'projects',
              header: 'Projets',
              render: (client) => (
                <span className="text-[var(--text-secondary)]">
                  {(client.projects ?? []).length}
                </span>
              ),
            },
            {
              key: 'revenue',
              header: 'Revenus',
              render: (client) => {
                const revenue = (client.finances ?? [])
                  .filter((f: { status: string | null }) => f.status === 'Payé')
                  .reduce((s: number, f: { amount: number | null }) => s + (Number(f.amount) ?? 0), 0)
                return (
                  <span className="text-[var(--text-secondary)]">
                    {revenue.toLocaleString('fr-FR')} €
                  </span>
                )
              },
            },
          ]}
        />
      )}
    </div>
  )
}
