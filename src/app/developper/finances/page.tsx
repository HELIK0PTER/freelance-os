import { createClient } from '@/lib/supabase/server'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { StatCard } from '@/components/ui/StatCard'
import { FinanceFormPanel } from './finance-form-panel'
import dynamic from 'next/dynamic'

const RevenueChart = dynamic(() => import('./revenue-chart').then(m => ({ default: m.RevenueChart })), {
  ssr: false,
  loading: () => <div className="h-[220px] rounded-xl bg-[rgba(0,0,0,0.03)] animate-pulse" />,
})
import { MaterialIcon } from '@/components/ui/MaterialIcon'

type Finance = {
  id: string
  type: string | null
  amount: number | null
  status: string | null
  issued_at: string | null
  paid_at: string | null
  created_at: string
  clients: { name: string } | null
  projects: { name: string; is_saas: boolean | null } | null
  commission_fee: number | null
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount)
}

function formatDate(date: string | null): string {
  if (!date) return '—'
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date))
}

function getMonthKey(dateStr: string | null): string {
  if (!dateStr) return 'Inconnu'
  const d = new Date(dateStr)
  return d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' })
}

export default async function FinancesPage() {
  const supabase = createClient()

  const [financesRes, collabsRes] = await Promise.all([
    supabase
      .from('finances')
      .select('*, clients:client_id(name), projects:project_id(name, is_saas)')
      .order('issued_at', { ascending: false }),
    supabase
      .from('collaborations')
      .select('commission_rate, projects(budget)')
      .not('commission_rate', 'is', null),
  ])

  if (financesRes.error) console.error('❌ Finances query error:', financesRes.error)
  if (collabsRes.error) console.error('❌ Collaborations query error:', collabsRes.error)

  const finances  = (financesRes.data ?? []) as unknown as Finance[]
  const collabs   = collabsRes.data ?? []

  // ── KPIs ──
  const totalFacture  = finances.filter((f) => f.type === 'Facture' || f.type === 'Acompte').reduce((s, f) => s + (f.amount ?? 0), 0)
  const totalPaye     = finances.filter((f) => f.status === 'Payé').reduce((s, f) => s + (f.amount ?? 0), 0)
  const enAttente     = finances.filter((f) => f.status === 'En attente' || f.status === 'Envoyé').reduce((s, f) => s + (f.amount ?? 0), 0)
  const enRetard      = finances.filter((f) => f.status === 'En retard').reduce((s, f) => s + (f.amount ?? 0), 0)

  // ── CA breakdown ──
  const caProjets     = finances.filter((f) => !f.projects?.is_saas && f.commission_fee == null).reduce((s, f) => s + (f.amount ?? 0), 0)
  const caSaas        = finances.filter((f) => f.projects?.is_saas).reduce((s, f) => s + (f.amount ?? 0), 0)
  const caCommissions = collabs.reduce((s, c) => {
    const budget = (c.projects as { budget?: number | null })?.budget ?? 0
    return s + (budget * (c.commission_rate ?? 0)) / 100
  }, 0)
  const caTotal       = caProjets + caSaas + caCommissions

  // ── Monthly chart data (last 6 months) ──
  const now = new Date()
  const months: string[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    months.push(d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }))
  }

  const monthlyData = months.map((month) => {
    const monthFinances = finances.filter((f) => getMonthKey(f.issued_at) === month && f.status === 'Payé')
    return {
      month,
      projets:      monthFinances.filter((f) => !f.projects?.is_saas).reduce((s, f) => s + (f.amount ?? 0), 0),
      saas:         monthFinances.filter((f) => f.projects?.is_saas).reduce((s, f) => s + (f.amount ?? 0), 0),
      commissions:  0, // commission data comes from collaborations, not dates — kept separate
    }
  })

  // ── Pending by client ──
  const pendingByClient: Record<string, { name: string; amount: number; oldest: string | null }> = {}
  finances
    .filter((f) => f.status === 'En attente' || f.status === 'Envoyé' || f.status === 'En retard')
    .forEach((f) => {
      const key  = f.clients?.name ?? 'Client inconnu'
      const curr = pendingByClient[key] ?? { name: key, amount: 0, oldest: null }
      curr.amount += f.amount ?? 0
      if (!curr.oldest || (f.issued_at && f.issued_at < curr.oldest)) curr.oldest = f.issued_at
      pendingByClient[key] = curr
    })

  const pendingClients = Object.values(pendingByClient).sort((a, b) => b.amount - a.amount)

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Finances"
        subtitle={`${finances.length} entrée${finances.length > 1 ? 's' : ''}`}
        action={<FinanceFormPanel />}
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Facturé"  value={formatCurrency(totalFacture)} />
        <StatCard label="Total Encaissé" value={formatCurrency(totalPaye)} />
        <StatCard label="En attente"     value={formatCurrency(enAttente)} />
        <StatCard
          label="En retard"
          value={formatCurrency(enRetard)}
          subtitle={enRetard > 0 ? '⚠ Action requise' : undefined}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart + Breakdown — 2/3 */}
        <div className="lg:col-span-2 space-y-4">
          {/* Monthly chart */}
          <div className="glass-card p-5">
            <h2 className="heading-section text-[14px] mb-4">Revenus mensuels</h2>
            <RevenueChart data={monthlyData} />
          </div>

          {/* CA Breakdown */}
          <div className="glass-card p-5">
            <h2 className="heading-section text-[14px] mb-4">Répartition du CA</h2>
            <div className="space-y-3">
              {[
                { label: 'Projets personnalisés', value: caProjets,     color: 'rgba(99,179,237,0.75)' },
                { label: 'Abonnements SaaS',      value: caSaas,        color: 'rgba(167,139,250,0.75)' },
                { label: 'Commissions Marketplace',value: caCommissions, color: 'rgba(52,211,153,0.65)' },
              ].map(({ label, value, color }) => {
                const pct = caTotal > 0 ? (value / caTotal) * 100 : 0
                return (
                  <div key={label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: color }} />
                        <span className="text-[var(--text-secondary)]">{label}</span>
                      </span>
                      <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                        {formatCurrency(value)}
                        <span className="text-[var(--text-tertiary)] font-normal ml-1.5">
                          ({pct.toFixed(0)}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[rgba(0,0,0,0.05)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: color }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Pending by client — 1/3 */}
        <div className="space-y-4">
          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <MaterialIcon name="schedule" size={14} className="text-[var(--text-secondary)]" />
              <h2 className="heading-section text-[14px]">Paiements en attente</h2>
            </div>

            {pendingClients.length === 0 ? (
              <p className="text-[var(--text-tertiary)] text-xs text-center py-4">
                Aucun paiement en attente
              </p>
            ) : (
              <div className="space-y-3">
                {pendingClients.map((c) => (
                  <div key={c.name} className="glass rounded-xl p-3 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-medium text-[var(--text-primary)] truncate">
                        {c.name}
                      </span>
                      {enRetard > 0 && (
                        <MaterialIcon name="warning" size={11} className="text-[rgba(248,113,113,0.7)] flex-shrink-0" />
                      )}
                    </div>
                    <span className="text-[13px] font-semibold tabular-nums" style={{ color: 'rgba(251,191,36,0.85)' }}>
                      {formatCurrency(c.amount)}
                    </span>
                    {c.oldest && (
                      <p className="text-[10px] text-[var(--text-tertiary)]">
                        Depuis le {formatDate(c.oldest)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Total CA rapide */}
          <div className="glass-card p-5 space-y-1">
            <span className="label-muted">CA total estimé</span>
            <div className="heading-display text-[24px]">{formatCurrency(caTotal)}</div>
            <p className="text-[11px] text-[var(--text-tertiary)]">Projets + SaaS + Commissions</p>
          </div>
        </div>
      </div>

      {/* Table complète */}
      {finances.length === 0 ? (
        <EmptyState message="Aucune entrée financière pour le moment." />
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="px-5 py-3 border-b border-[rgba(0,0,0,0.05)]">
            <h2 className="heading-section text-[14px]">Toutes les transactions</h2>
          </div>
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
                {finances.map((finance) => (
                  <tr
                    key={finance.id}
                    className="border-b border-[rgba(0,0,0,0.03)] hover:bg-[var(--glass-bg-hover)] transition-colors duration-200"
                  >
                    <td className="px-5 py-3.5 text-[var(--text-primary)] text-[13px] font-medium">
                      <div className="flex items-center gap-2">
                        {finance.type ?? '—'}
                        {finance.projects?.is_saas && (
                          <span className="badge-glass bg-[var(--accent-purple)] border border-[rgba(175,82,222,0.15)] text-[rgba(175,82,222,0.8)] text-[9px]">
                            SaaS
                          </span>
                        )}
                      </div>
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
