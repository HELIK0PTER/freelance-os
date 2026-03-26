import Link from 'next/link'
import { getClients } from '@/lib/actions/clients'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { ClientFormPanel } from './client-form-panel'

export default async function CRMPage() {
  let clients: Awaited<ReturnType<typeof getClients>> = []
  try {
    clients = await getClients()
  } catch {
    // Supabase not configured yet
  }

  const totalRevenue = clients.reduce((sum, c) => {
    const paid = (c.finances ?? [])
      .filter((f: { status: string | null }) => f.status === 'Payé')
      .reduce((s: number, f: { amount: number | null }) => s + (f.amount ?? 0), 0)
    return sum + paid
  }, 0)

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="CRM"
        subtitle={`${clients.length} client${clients.length > 1 ? 's' : ''} · ${totalRevenue.toLocaleString('fr-FR')} € de revenus`}
        action={<ClientFormPanel />}
      />

      {clients.length === 0 ? (
        <EmptyState message="Aucun client. Ajoutez votre premier client." />
      ) : (
        <div className="glass-card overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[rgba(255,255,255,0.05)]">
                <th className="label-muted px-5 py-3">Nom</th>
                <th className="label-muted px-5 py-3">Statut</th>
                <th className="label-muted px-5 py-3">Contacts</th>
                <th className="label-muted px-5 py-3">Projets</th>
                <th className="label-muted px-5 py-3">Revenus</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => {
                const revenue = (client.finances ?? [])
                  .filter((f: { status: string | null }) => f.status === 'Payé')
                  .reduce((s: number, f: { amount: number | null }) => s + (f.amount ?? 0), 0)
                return (
                  <tr
                    key={client.id}
                    className="border-b border-[rgba(255,255,255,0.03)] hover:bg-[var(--glass-bg-hover)] transition-colors"
                  >
                    <td className="px-5 py-3">
                      <Link
                        href={`/crm/${client.id}`}
                        className="text-[var(--text-primary)] hover:text-[rgba(99,179,237,0.95)] transition-colors font-medium"
                      >
                        {client.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={client.status} />
                    </td>
                    <td className="px-5 py-3 text-[var(--text-secondary)]">
                      {(client.contacts ?? []).length}
                    </td>
                    <td className="px-5 py-3 text-[var(--text-secondary)]">
                      {(client.projects ?? []).length}
                    </td>
                    <td className="px-5 py-3 text-[var(--text-secondary)]">
                      {revenue.toLocaleString('fr-FR')} €
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
