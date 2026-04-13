import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getCampaign } from '@/lib/actions/campaigns'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

function TypeIcon({ type }: { type: string | null }) {
  if (type === 'cold-email') return <MaterialIcon name="mail" size={16} className="text-blue-400" />
  if (type === 'cold-call') return <MaterialIcon name="phone" size={16} className="text-purple-400" />
  return <MaterialIcon name="bolt" size={16} className="text-amber-400" />
}

function typeLabel(type: string | null) {
  if (type === 'cold-email') return 'Cold Email'
  if (type === 'cold-call') return 'Cold Call'
  return 'Autre'
}

export default async function CampaignDetailPage({
  params,
}: {
  params: { id: string }
}) {
  let campaign: Awaited<ReturnType<typeof getCampaign>>
  try {
    campaign = await getCampaign(params.id)
  } catch {
    notFound()
  }

  type ProspectRow = {
    id: string
    name: string
    email: string | null
    company: string | null
    status: string | null
    estimated_budget: string | null
    follow_up_date: string | null
    created_at: string
  }

  const prospects = (campaign.prospects ?? []) as ProspectRow[]
  const wonCount = prospects.filter((p) => p.status === 'Gagné').length
  const fillRate = campaign.target_count
    ? Math.round((prospects.length / campaign.target_count) * 100)
    : null

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={campaign.name}
        backHref="/developper/crm/prospection/campagnes"
        action={<StatusBadge status={campaign.status} />}
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard label="Prospects" value={prospects.length} />
        <StatCard label="Objectif" value={campaign.target_count ?? '—'} />
        <StatCard label="Gagnés" value={wonCount} />
        <StatCard
          label="Taux de remplissage"
          value={fillRate !== null ? `${fillRate} %` : '—'}
        />
      </div>

      {/* Info */}
      <div className="glass-card p-5">
        <h2 className="heading-section mb-4">Informations</h2>
        <div className="flex flex-wrap gap-6 text-sm text-[var(--text-secondary)]">
          <div className="flex items-center gap-2">
            <TypeIcon type={campaign.type} />
            {typeLabel(campaign.type)}
          </div>
          {campaign.wave_number && (
            <div className="flex items-center gap-2">
              <span className="badge-glass text-[10px]">Vague {campaign.wave_number}</span>
            </div>
          )}
          {campaign.target_count && (
            <div className="flex items-center gap-2">
              <MaterialIcon name="target" size={14} />
              {campaign.target_count} cibles
            </div>
          )}
          <div className="flex items-center gap-2">
            <MaterialIcon name="calendar_today" size={14} />
            {new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }).format(
              new Date(campaign.created_at)
            )}
          </div>
        </div>

        {/* Progress bar */}
        {fillRate !== null && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-1.5 text-xs text-[var(--text-tertiary)]">
              <span>Avancement</span>
              <span>{Math.min(fillRate, 100)} %</span>
            </div>
            <div className="h-1.5 rounded-full bg-[rgba(0,0,0,0.06)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[rgba(52,211,153,0.6)] transition-all"
                style={{ width: `${Math.min(fillRate, 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Prospects list */}
      <div className="glass-card p-5">
        <h2 className="heading-section mb-4">
          <MaterialIcon name="group" size={14} className="inline mr-2 opacity-60" />
          Prospects ({prospects.length})
        </h2>
        {prospects.length === 0 ? (
          <p className="text-[var(--text-tertiary)] text-sm">
            Aucun prospect associé à cette campagne.
          </p>
        ) : (
          <div className="space-y-2">
            {prospects.map((prospect) => (
              <Link
                key={prospect.id}
                href={`/developper/crm/prospection/${prospect.id}`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--glass-bg-hover)] transition-colors"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="text-[var(--text-primary)] font-medium text-sm">
                    {prospect.name}
                  </span>
                  {prospect.company && (
                    <span className="text-[var(--text-tertiary)] text-xs">{prospect.company}</span>
                  )}
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  {prospect.estimated_budget && (
                    <span className="text-xs text-[var(--text-tertiary)]">
                      {prospect.estimated_budget}
                    </span>
                  )}
                  <StatusBadge status={prospect.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
