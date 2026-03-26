import { createClient } from '@/lib/supabase/server'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { ProspectFormDialog } from './prospect-form-dialog'

type Prospect = {
  id: string
  name: string
  email: string | null
  company: string | null
  source: string | null
  status: string | null
  estimated_budget: string | null
  notes: string | null
  follow_up_date: string | null
  created_at: string
}

const KANBAN_COLS = [
  'Nouveau lead',
  'Contacté',
  'En discussion',
  'Proposition envoyée',
  'Gagné',
  'Perdu',
  'Sans suite',
]

function formatDate(date: string | null): string {
  if (!date) return ''
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short' }).format(new Date(date))
}

export default async function ProspectionPage() {
  const supabase = createClient()
  const { data } = await supabase
    .from('prospects')
    .select('*')
    .order('created_at', { ascending: false })

  const prospects = (data ?? []) as unknown as Prospect[]

  const byStatus: Record<string, Prospect[]> = Object.fromEntries(KANBAN_COLS.map(s => [s, []]))
  prospects.forEach(p => {
    const key = p.status ?? 'Nouveau lead'
    if (byStatus[key]) byStatus[key].push(p)
    else byStatus['Nouveau lead'].push(p)
  })

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Prospection"
        subtitle={`${prospects.length} prospect${prospects.length > 1 ? 's' : ''}`}
        action={<ProspectFormDialog />}
      />

      {prospects.length === 0 ? (
        <EmptyState message="Aucun prospect pour le moment." />
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {KANBAN_COLS.map(status => (
            <div key={status} className="glass-strong rounded-2xl p-4 min-w-[240px] flex-shrink-0">
              <div className="flex items-center justify-between mb-3">
                <h3 className="heading-section text-[14px]">{status}</h3>
                <span className="badge-glass bg-[var(--glass-bg)] border border-[var(--glass-border)] text-[var(--text-tertiary)]">
                  {byStatus[status].length}
                </span>
              </div>
              <div className="space-y-2">
                {byStatus[status].map(prospect => (
                  <div key={prospect.id} className="glass-card glass-wet p-3">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className="text-[var(--text-primary)] text-[13px] font-medium leading-snug">
                        {prospect.name}
                      </span>
                      <StatusBadge status={prospect.status} />
                    </div>
                    {prospect.company && (
                      <p className="text-[11px] text-[var(--text-secondary)] mb-1">{prospect.company}</p>
                    )}
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-2">
                      {prospect.estimated_budget && (
                        <span className="text-[11px] text-[var(--text-tertiary)]">
                          Budget: {prospect.estimated_budget}
                        </span>
                      )}
                      {prospect.follow_up_date && (
                        <span className="text-[11px] text-[var(--text-tertiary)]">
                          Suivi: {formatDate(prospect.follow_up_date)}
                        </span>
                      )}
                    </div>
                    {prospect.source && (
                      <span className="badge-glass bg-[var(--accent-purple)] border border-[rgba(175,82,222,0.15)] text-[rgba(175,82,222,0.8)] text-[10px] mt-2">
                        {prospect.source}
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
