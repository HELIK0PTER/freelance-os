import { createClient } from '@/lib/supabase/server'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { StatCard } from '@/components/ui/StatCard'
import { FinanceFormDialog } from './finance-form-dialog'

type Finance = {
  id: string
  type: string | null
  amount: number | null
  status: string | null
  issued_at: string | null
  paid_at: string | null
  created_at: string
  clients: { name: string } | null
  projects: { name: string } | null
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount)
}

function formatDate(date: string | null): string {
  if (!date) return '—'
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date))
}

export default async function FinancesPage() {
  const supabase = createClient()
  const { data } = await supabase
    .from('finances')
    .select('*, clients:client_id(name), projects:project_id(name)')
    .order('created_at', { ascending: false })

  const finances = (data ?? []) as unknown as Finance[]

  const totalFacture = finances
    .filter(f => f.type === 'Facture' || f.type === 'Acompte')
    .reduce((sum, f) => sum + (f.amount ?? 0), 0)

  const totalPaye = finances
    .filter(f => f.status === 'Payé')
    .reduce((sum, f) => sum + (f.amount ?? 0), 0)

  const enAttente = finances
    .filter(f => f.status === 'En attente' || f.status === 'Envoyé')
    .reduce((sum, f) => sum + (f.amount ?? 0), 0)

  const enRetard = finances
    .filter(f => f.status === 'En retard')
    .reduce((sum, f) => sum + (f.amount ?? 0), 0)

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Finances"
        subtitle={`${finances.length} entrée${finances.length > 1 ? 's' : ''}`}
        action={<FinanceFormDialog />}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Facturé" value={formatCurrency(totalFacture)} />
        <StatCard label="Total Payé" value={formatCurrency(totalPaye)} />
        <StatCard label="En attente" value={formatCurrency(enAttente)} />
        <StatCard label="En retard" value={formatCurrency(enRetard)} subtitle={enRetard > 0 ? 'Action requise' : undefined} />
      </div>

      {finances.length === 0 ? (
        <EmptyState message="Aucune entrée financière pour le moment." />
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[rgba(0,0,0,0.05)]">
                  <th className="label-muted text-left px-5 py-3">Type</th>
                  <th className="label-muted text-left px-5 py-3">Client</th>
                  <th className="label-muted text-left px-5 py-3">Projet</th>
                  <th className="label-muted text-right px-5 py-3">Montant</th>
                  <th className="label-muted text-left px-5 py-3">Statut</th>
                  <th className="label-muted text-left px-5 py-3">Émis le</th>
                </tr>
              </thead>
              <tbody>
                {finances.map(finance => (
                  <tr
                    key={finance.id}
                    className="border-b border-[rgba(0,0,0,0.03)] hover:bg-[var(--glass-bg-hover)] transition-colors duration-200"
                  >
                    <td className="px-5 py-3.5 text-[var(--text-primary)] text-[13px] font-medium">
                      {finance.type ?? '—'}
                    </td>
                    <td className="px-5 py-3.5 text-[var(--text-secondary)] text-[13px]">
                      {finance.clients?.name ?? '—'}
                    </td>
                    <td className="px-5 py-3.5 text-[var(--text-secondary)] text-[13px]">
                      {finance.projects?.name ?? '—'}
                    </td>
                    <td className="px-5 py-3.5 text-[var(--text-primary)] text-[13px] font-semibold text-right tabular-nums">
                      {finance.amount != null ? formatCurrency(finance.amount) : '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={finance.status} />
                    </td>
                    <td className="px-5 py-3.5 text-[var(--text-tertiary)] text-[13px]">
                      {formatDate(finance.issued_at)}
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
