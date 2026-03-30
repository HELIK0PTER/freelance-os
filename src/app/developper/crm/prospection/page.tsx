import { createClient } from '@/lib/supabase/server'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { ProspectFormPanel } from './prospect-form-panel'
import { ConversionPanel } from './conversion-panel'
import { getEntreprisesForSelect } from '@/lib/actions/entreprises'
import Link from 'next/link'
import {
  MailOpen, Phone, Layers, Link2, Briefcase, Share2,
  CalendarDays, Users as UsersIcon, UserPlus, Globe, Zap,
} from 'lucide-react'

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
  converted_to_client_id: string | null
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

const COL_ACCENT: Record<string, string> = {
  'Nouveau lead':        'rgba(255,255,255,0.30)',
  'Contacté':           'rgba(99,179,237,0.12)',
  'En discussion':      'rgba(99,179,237,0.18)',
  'Proposition envoyée':'rgba(251,191,36,0.15)',
  'Gagné':              'rgba(52,211,153,0.15)',
  'Perdu':              'rgba(248,113,113,0.12)',
  'Sans suite':         'rgba(255,255,255,0.10)',
}

function formatDate(date: string | null): string {
  if (!date) return ''
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short' }).format(new Date(date))
}

export default async function ProspectionCRMPage() {
  const supabase = createClient()

  const [prospectsRes, campaignsRes, entreprises] = await Promise.all([
    supabase.from('prospects').select('*').order('created_at', { ascending: false }),
    supabase.from('campaigns').select('id, name, type').eq('status', 'Active'),
    getEntreprisesForSelect(),
  ])

  const prospects = (prospectsRes.data ?? []) as Prospect[]
  const activeCampaigns = campaignsRes.data ?? []

  const byStatus: Record<string, Prospect[]> = Object.fromEntries(
    KANBAN_COLS.map((s) => [s, []])
  )
  prospects.forEach((p) => {
    const key = p.status ?? 'Nouveau lead'
    if (byStatus[key]) byStatus[key].push(p)
    else byStatus['Nouveau lead'].push(p)
  })

  const wonCount = byStatus['Gagné'].length
  const totalCount = prospects.length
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
                  'cold-email': <MailOpen size={10} />,
                  'cold-call': <Phone size={10} />,
                  'linkedin': <Link2 size={10} />,
                  'malt': <Briefcase size={10} />,
                  'reseau-social': <Share2 size={10} />,
                  'evenement': <CalendarDays size={10} />,
                  'salon': <UsersIcon size={10} />,
                  'referral': <UserPlus size={10} />,
                  'site-web': <Globe size={10} />,
                }
                return (
                  <span key={c.id} className="badge-glass text-[10px] flex items-center gap-1">
                    {iconMap[c.type ?? ''] ?? <Zap size={10} />}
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
          <Layers size={14} />
          Gérer les recherches
        </Link>
      </div>

      {/* Kanban */}
      {prospects.length === 0 ? (
        <EmptyState message="Aucun prospect pour le moment. Ajoutez-en un pour démarrer votre pipeline." />
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {KANBAN_COLS.map((status) => (
            <div
              key={status}
              className="rounded-2xl p-4 min-w-[240px] flex-shrink-0"
              style={{ background: COL_ACCENT[status], border: '1px solid var(--glass-border)' }}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="heading-section text-[13px]">{status}</h3>
                <span className="badge-glass bg-[var(--glass-bg)] border border-[var(--glass-border)] text-[var(--text-tertiary)] text-[10px]">
                  {byStatus[status].length}
                </span>
              </div>

              <div className="space-y-2">
                {byStatus[status].map((prospect) => (
                  <Link key={prospect.id} href={`/developper/crm/prospection/${prospect.id}`} className="glass-card glass-wet p-3 block">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className="text-[var(--text-primary)] text-[13px] font-medium leading-snug">
                        {prospect.name}
                      </span>
                      <StatusBadge status={prospect.status} />
                    </div>

                    {prospect.company && (
                      <p className="text-[11px] text-[var(--text-secondary)] mb-1">{prospect.company}</p>
                    )}

                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1.5">
                      {prospect.estimated_budget && (
                        <span className="text-[11px] text-[var(--text-tertiary)]">
                          {prospect.estimated_budget}
                        </span>
                      )}
                      {prospect.follow_up_date && (
                        <span className="text-[11px] text-[var(--text-tertiary)]">
                          Suivi: {formatDate(prospect.follow_up_date)}
                        </span>
                      )}
                    </div>

                    {prospect.source && (
                      <span className="badge-glass bg-[var(--accent-purple)] border border-[rgba(175,82,222,0.15)] text-[rgba(175,82,222,0.8)] text-[10px] mt-2 inline-block">
                        {prospect.source}
                      </span>
                    )}

                    {/* Panneau de conversion uniquement sur la colonne "Gagné" */}
                    {status === 'Gagné' && !prospect.converted_to_client_id && (
                      <ConversionPanel
                        prospect={{
                          id: prospect.id,
                          name: prospect.name,
                          email: prospect.email,
                          company: prospect.company,
                          estimated_budget: prospect.estimated_budget,
                          notes: prospect.notes,
                        }}
                        entreprises={entreprises}
                      />
                    )}
                  </Link>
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
