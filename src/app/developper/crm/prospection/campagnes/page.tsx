import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { CampaignFormPanel } from './campaign-form-panel'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import Link from 'next/link'

const STATUS_COLORS: Record<string, string> = {
  'Planifiée': 'rgba(99,179,237,0.15)',
  'Active':    'rgba(52,211,153,0.15)',
  'Terminée':  'rgba(255,255,255,0.10)',
  'En pause':  'rgba(251,191,36,0.12)',
}

const STATUS_DOT: Record<string, string> = {
  'Planifiée': 'bg-blue-400',
  'Active':    'bg-teal-400',
  'Terminée':  'bg-gray-400',
  'En pause':  'bg-amber-400',
}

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

export default async function CampagnesPage() {
  const supabase = createClient()

  const { data } = await supabase
    .from('campaigns')
    .select('*, prospects(id)')
    .order('created_at', { ascending: false })

  const campaigns = data ?? []

  const activeCampaigns  = campaigns.filter((c) => c.status === 'Active').length
  const totalProspects   = campaigns.reduce((acc, c) => acc + (c.prospects?.length ?? 0), 0)

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Breadcrumb */}
      <Link
        href="/developper/crm/prospection"
        className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
      >
        <MaterialIcon name="arrow_back" size={14} />
        Retour à la Prospection
      </Link>

      <PageHeader
        title="Campagnes"
        subtitle={`${campaigns.length} campagne${campaigns.length > 1 ? 's' : ''} · ${activeCampaigns} active${activeCampaigns > 1 ? 's' : ''}`}
        action={<CampaignFormPanel />}
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-5">
          <span className="label-muted block mb-2">Campagnes actives</span>
          <span className="heading-display text-3xl">{activeCampaigns}</span>
        </div>
        <div className="glass-card p-5">
          <span className="label-muted block mb-2">Prospects générés</span>
          <span className="heading-display text-3xl">{totalProspects}</span>
        </div>
        <div className="glass-card p-5">
          <span className="label-muted block mb-2">Vagues lancées</span>
          <span className="heading-display text-3xl">{campaigns.length}</span>
        </div>
      </div>

      {/* Liste */}
      {campaigns.length === 0 ? (
        <EmptyState message="Aucune campagne pour l'instant. Créez votre première vague d'outreach." />
      ) : (
        <div className="space-y-3">
          {campaigns.map((campaign) => {
            const prospectsCount = campaign.prospects?.length ?? 0
            const fillRate = campaign.target_count
              ? Math.round((prospectsCount / campaign.target_count) * 100)
              : null

            return (
              <Link
                key={campaign.id}
                href={`/developper/crm/prospection/campagnes/${campaign.id}`}
                className="glass-card glass-wet p-5 flex items-center gap-5 block"
                style={{ background: STATUS_COLORS[campaign.status ?? 'Planifiée'] ?? 'var(--glass-bg)' }}
              >
                {/* Type icon */}
                <div className="glass rounded-xl p-3 flex-shrink-0">
                  <TypeIcon type={campaign.type} />
                </div>

                {/* Infos */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-[var(--text-primary)] text-sm truncate">
                      {campaign.name}
                    </span>
                    {campaign.wave_number && (
                      <span className="badge-glass text-[10px]">Vague {campaign.wave_number}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-[11px] text-[var(--text-secondary)]">
                    <span>{typeLabel(campaign.type)}</span>
                    {campaign.target_count && (
                      <span className="flex items-center gap-1">
                        <MaterialIcon name="target" size={10} />
                        {campaign.target_count} cibles
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <MaterialIcon name="group" size={10} />
                      {prospectsCount} prospect{prospectsCount > 1 ? 's' : ''}
                    </span>
                  </div>

                  {/* Progress bar */}
                  {fillRate !== null && (
                    <div className="mt-2 h-1 rounded-full bg-[rgba(0,0,0,0.06)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[rgba(52,211,153,0.6)] transition-all"
                        style={{ width: `${Math.min(fillRate, 100)}%` }}
                      />
                    </div>
                  )}
                </div>

                {/* Status badge */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span
                    className={`w-2 h-2 rounded-full ${STATUS_DOT[campaign.status ?? 'Planifiée'] ?? 'bg-gray-400'}`}
                  />
                  <span className="text-xs text-[var(--text-secondary)]">{campaign.status}</span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
