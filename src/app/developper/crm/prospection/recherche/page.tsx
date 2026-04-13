import { getCampaigns, getSuccessfulMethods } from '@/lib/actions/campaigns'
import { PageHeader } from '@/components/ui/PageHeader'
import { RechercheFormPanel } from './recherche-form-panel'
import { RechercheTabs } from './recherche-tabs'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import Link from 'next/link'

function TypeIcon({ type }: { type: string | null }) {
  switch (type) {
    case 'cold-email':    return <MaterialIcon name="mail" size={16} className="text-blue-400" />
    case 'cold-call':     return <MaterialIcon name="phone" size={16} className="text-purple-400" />
    case 'linkedin':      return <MaterialIcon name="link" size={16} className="text-blue-500" />
    case 'malt':          return <MaterialIcon name="work" size={16} className="text-orange-400" />
    case 'reseau-social': return <MaterialIcon name="share" size={16} className="text-pink-400" />
    case 'evenement':     return <MaterialIcon name="calendar_today" size={16} className="text-teal-400" />
    case 'salon':         return <MaterialIcon name="bolt" size={16} className="text-indigo-400" />
    case 'referral':      return <MaterialIcon name="person_add" size={16} className="text-green-400" />
    case 'site-web':      return <MaterialIcon name="language" size={16} className="text-cyan-400" />
    default:              return <MaterialIcon name="bolt" size={16} className="text-amber-400" />
  }
}

export default async function RecherchePage() {
  const [recherches, successMethods] = await Promise.all([
    getCampaigns(),
    getSuccessfulMethods(),
  ])

  const activeCount = recherches.filter((r) => r.status === 'Active').length
  const totalProspects = recherches.reduce((acc, r) => acc + (r.prospects?.length ?? 0), 0)

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <Link
        href="/developper/crm/prospection"
        className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
      >
        <MaterialIcon name="arrow_back" size={14} />
        Retour à la Prospection
      </Link>

      <PageHeader
        title="Recherche"
        subtitle={`${recherches.length} recherche${recherches.length > 1 ? 's' : ''} · ${activeCount} active${activeCount > 1 ? 's' : ''}`}
        action={<RechercheFormPanel />}
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-5">
          <span className="label-muted block mb-2">Recherches actives</span>
          <span className="heading-display text-3xl">{activeCount}</span>
        </div>
        <div className="glass-card p-5">
          <span className="label-muted block mb-2">Prospects générés</span>
          <span className="heading-display text-3xl">{totalProspects}</span>
        </div>
        <div className="glass-card p-5">
          <span className="label-muted block mb-2">Total recherches</span>
          <span className="heading-display text-3xl">{recherches.length}</span>
        </div>
      </div>

      {/* Méthodes gagnantes */}
      {successMethods.length > 0 && (
        <div className="glass-card p-5" style={{ background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.15)' }}>
          <div className="flex items-center gap-2 mb-4">
            <MaterialIcon name="emoji_events" size={16} className="text-amber-400" />
            <h2 className="heading-section">Méthodes gagnantes</h2>
          </div>
          <div className="space-y-3">
            {successMethods.map((method) => (
              <Link
                key={method.id}
                href={`/developper/crm/prospection/recherche/${method.id}`}
                className="glass rounded-xl p-4 block hover:bg-[var(--glass-bg-hover)] transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <TypeIcon type={method.type} />
                    <span className="text-sm font-medium text-[var(--text-primary)]">{method.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="badge-glass text-[10px] text-[rgba(52,211,153,0.8)] border border-[rgba(52,211,153,0.2)]">
                      {method.conversionRate}% conversion
                    </span>
                    <span className="text-[10px] text-[var(--text-tertiary)]">
                      {method.wonCount}/{method.totalCount} gagnés
                    </span>
                  </div>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {method.success_method}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Liste avec onglets de filtrage */}
      <RechercheTabs recherches={recherches} />
    </div>
  )
}
