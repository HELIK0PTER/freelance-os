import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getCampaign } from '@/lib/actions/campaigns'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { CampaignProspectPanel } from './campaign-prospect-panel'
import { CampaignTools } from './campaign-tools'
import { CampaignNotes } from './campaign-notes'
import { ActionLog } from './action-log'
import { CATEGORIES } from './constants'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

function TypeIcon({ type }: { type: string | null }) {
  switch (type) {
    case 'cold-email':    return <MaterialIcon name="mail" size={16} className="text-blue-400" />
    case 'cold-call':     return <MaterialIcon name="phone" size={16} className="text-purple-400" />
    case 'linkedin':      return <MaterialIcon name="link" size={16} className="text-blue-500" />
    case 'malt':          return <MaterialIcon name="work" size={16} className="text-orange-400" />
    case 'reseau-social': return <MaterialIcon name="share" size={16} className="text-pink-400" />
    case 'evenement':     return <MaterialIcon name="calendar_today" size={16} className="text-teal-400" />
    case 'salon':         return <MaterialIcon name="group" size={16} className="text-indigo-400" />
    case 'referral':      return <MaterialIcon name="person_add" size={16} className="text-green-400" />
    case 'site-web':      return <MaterialIcon name="language" size={16} className="text-cyan-400" />
    default:              return <MaterialIcon name="bolt" size={16} className="text-amber-400" />
  }
}

function typeLabel(type: string | null) {
  const labels: Record<string, string> = {
    'cold-email':    'Cold Email',
    'cold-call':     'Cold Call',
    'linkedin':      'LinkedIn',
    'malt':          'Malt',
    'reseau-social': 'Réseau Social',
    'evenement':     'Événement',
    'salon':         'Salon',
    'referral':      'Bouche-à-oreille',
    'site-web':      'Site Web',
    'other':         'Autre',
  }
  return labels[type ?? ''] ?? 'Autre'
}

export default async function RechercheDetailPage({
  params,
}: {
  params: { id: string }
}) {
  let recherche: Awaited<ReturnType<typeof getCampaign>>
  try {
    recherche = await getCampaign(params.id)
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

  type ActionRow = {
    id: string
    content: string
    action_type: string
    created_at: string
  }

  const prospects = (recherche.prospects ?? []) as ProspectRow[]
  const actions = ((recherche.campaign_actions ?? []) as ActionRow[]).sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )
  const wonCount = prospects.filter((p) => p.status === 'Gagné').length
  const fillRate = recherche.target_count
    ? Math.round((prospects.length / recherche.target_count) * 100)
    : null
  const categoryMeta = CATEGORIES[recherche.category ?? 'active']
  const showSuccessMethod = recherche.status === 'Terminée' && wonCount > 0

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={recherche.name}
        backHref="/developper/crm/prospection/recherche"
        action={
          <div className="flex items-center gap-3">
            <CampaignProspectPanel
              campaignId={recherche.id}
              campaignType={recherche.type}
            />
            <StatusBadge status={recherche.status} />
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard label="Prospects" value={prospects.length} />
        <StatCard label="Objectif" value={recherche.target_count ?? '—'} />
        <StatCard label="Gagnés" value={wonCount} />
        <StatCard label="Taux de remplissage" value={fillRate !== null ? `${fillRate} %` : '—'} />
      </div>

      {/* Info */}
      <div className="glass-card p-5">
        <h2 className="heading-section mb-4">Informations</h2>
        <div className="flex flex-wrap gap-6 text-sm text-[var(--text-secondary)]">
          <div className="flex items-center gap-2">
            <TypeIcon type={recherche.type} />
            {typeLabel(recherche.type)}
          </div>
          {categoryMeta && (
            <span
              className="badge-glass text-[10px]"
              style={{ background: categoryMeta.color }}
            >
              {categoryMeta.label}
            </span>
          )}
          {recherche.wave_number && (
            <div className="flex items-center gap-2">
              <span className="badge-glass text-[10px]">Vague {recherche.wave_number}</span>
            </div>
          )}
          {recherche.target_count && (
            <div className="flex items-center gap-2">
              <MaterialIcon name="target" size={14} />
              {recherche.target_count} cibles
            </div>
          )}
          <div className="flex items-center gap-2">
            <MaterialIcon name="calendar_today" size={14} />
            {new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }).format(
              new Date(recherche.created_at)
            )}
          </div>
        </div>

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
            Aucun prospect associé. Utilisez le bouton ci-dessus pour en ajouter ou importez un CSV ci-dessous.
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
                  <span className="text-[var(--text-primary)] font-medium text-sm">{prospect.name}</span>
                  {prospect.company && (
                    <span className="text-[var(--text-tertiary)] text-xs">{prospect.company}</span>
                  )}
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  {prospect.estimated_budget && (
                    <span className="text-xs text-[var(--text-tertiary)]">{prospect.estimated_budget}</span>
                  )}
                  <StatusBadge status={prospect.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Notes + Méthode gagnante */}
      <CampaignNotes
        campaignId={recherche.id}
        initialNotes={recherche.notes}
        initialSuccessMethod={recherche.success_method}
        showSuccessMethod={showSuccessMethod}
      />

      {/* Journal d'actions */}
      <div className="glass-card p-5">
        <h2 className="heading-section mb-4">Journal d&apos;actions</h2>
        <ActionLog campaignId={recherche.id} actions={actions} />
      </div>

      {/* Outils de campagne */}
      <CampaignTools
        campaignId={recherche.id}
        campaignType={recherche.type}
      />
    </div>
  )
}
