import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { ProspectFormPanel } from './prospect-form-panel'
import { getEntreprisesForSelect } from '@/lib/actions/entreprises'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { ProspectionKanban } from './prospection-kanban'
import Link from 'next/link'

export default async function ProspectionCRMPage() {
  const supabase = createClient()

  const [prospectsRes, campaignsRes, entreprises] = await Promise.all([
    supabase.from('prospects').select('*').order('created_at', { ascending: false }),
    supabase.from('campaigns').select('id, name, type').eq('status', 'Active'),
    getEntreprisesForSelect(),
  ])

  const prospects = (prospectsRes.data ?? []).map((p) => ({
    ...p,
    status: p.status ?? 'Nouveau lead',
  }))
  const activeCampaigns = campaignsRes.data ?? []

  const totalCount = prospects.length
  const wonCount = prospects.filter((p) => p.status === 'Gagné').length
  const conversionRate = totalCount > 0 ? Math.round((wonCount / totalCount) * 100) : 0

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title="Prospection"
        subtitle={`${totalCount} prospect${totalCount > 1 ? 's' : ''} · ${conversionRate}% conversion`}
        action={<ProspectFormPanel />}
      />

      {/* Stats + Campaign quick links */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="glass rounded-xl px-4 py-2.5 flex items-center gap-3">
          <span className="label-muted">Campagnes actives</span>
          {activeCampaigns.length === 0 ? (
            <span className="text-[var(--text-tertiary)] text-xs">aucune</span>
          ) : (
            <div className="flex gap-2 flex-wrap">
              {activeCampaigns.map((c) => {
                const iconMap: Record<string, React.ReactNode> = {
                  'cold-email': <MaterialIcon name="mail" size={10} />,
                  'cold-call': <MaterialIcon name="phone" size={10} />,
                  'linkedin': <MaterialIcon name="link" size={10} />,
                  'malt': <MaterialIcon name="work" size={10} />,
                  'reseau-social': <MaterialIcon name="share" size={10} />,
                  'evenement': <MaterialIcon name="calendar_today" size={10} />,
                  'salon': <MaterialIcon name="group" size={10} />,
                  'referral': <MaterialIcon name="person_add" size={10} />,
                  'site-web': <MaterialIcon name="language" size={10} />,
                }
                return (
                  <span key={c.id} className="badge-glass text-[10px] flex items-center gap-1">
                    {iconMap[c.type ?? ''] ?? <MaterialIcon name="bolt" size={10} />}
                    {c.name}
                  </span>
                )
              })}
            </div>
          )}
        </div>
        <Link
          href="/developper/crm/prospection/recherche"
          className="glass rounded-xl px-4 py-2.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-2 transition-colors"
        >
          <MaterialIcon name="layers" size={14} />
          Gérer les recherches
        </Link>
      </div>

      {/* Kanban */}
      {prospects.length === 0 ? (
        <EmptyState message="Aucun prospect pour le moment. Ajoutez-en un pour démarrer votre pipeline." />
      ) : (
        <ProspectionKanban prospects={prospects} entreprises={entreprises} />
      )}
    </div>
  )
}
