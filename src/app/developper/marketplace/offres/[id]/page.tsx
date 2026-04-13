import { createClient } from '@/lib/supabase/server'
import { getOfferById, getOfferApplications } from '@/lib/actions/marketplace'
import { PageHeader } from '@/components/ui/PageHeader'
import { ApplyPanel } from './apply-panel'
import { ApplicationCard } from './application-card'
import { notFound } from 'next/navigation'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

const TYPE_CONFIG: Record<string, { label: string; color: string; bgColor: string; icon: React.ReactNode }> = {
  recherche_partenaire: {
    label: 'Recherche de partenaire',
    color: 'rgba(167,139,250,0.9)',
    bgColor: 'var(--accent-purple)',
    icon: <MaterialIcon name="handshake" size={14} />,
  },
  projet_collaboratif: {
    label: 'Projet collaboratif',
    color: 'rgba(48,209,88,0.9)',
    bgColor: 'var(--accent-teal)',
    icon: <MaterialIcon name="view_kanban" size={14} />,
  },
  cession: {
    label: 'Cession de devis',
    color: 'rgba(255,159,10,0.9)',
    bgColor: 'var(--accent-amber)',
    icon: <MaterialIcon name="swap_horiz" size={14} />,
  },
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(d))
}

function Avatar({ name, url, size = 'md' }: { name: string | null; url: string | null; size?: 'sm' | 'md' }) {
  const s = size === 'sm' ? 'w-8 h-8 text-[10px]' : 'w-12 h-12 text-sm'
  if (url) {
    return <img src={url} alt={name ?? ''} className={`${s} rounded-full object-cover border border-[var(--glass-border)]`} />
  }
  const initials = name ? name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() : '?'
  return (
    <div className={`${s} rounded-full glass flex items-center justify-center font-semibold text-[var(--text-primary)]`}>
      {initials}
    </div>
  )
}

export default async function OfferDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = createClient()

  let offer
  try {
    offer = await getOfferById(id)
  } catch {
    notFound()
  }

  if (!offer) notFound()

  const applications = await getOfferApplications(id)
  const currentUser = (await supabase.auth.getUser()).data.user
  const isOwner = currentUser?.id === offer.created_by
  const hasApplied = applications.some((a) => a.user_id === currentUser?.id)

  const typeConf = TYPE_CONFIG[offer.offer_type] ?? TYPE_CONFIG['cession']
  const author = offer.profiles as { id: string; full_name: string | null; email: string | null; avatar_url: string | null } | null
  const project = offer.projects as { id: string; name: string; status: string; budget: number | null; billing_type?: string | null; client_id?: string | null; clients?: { name: string } | null } | null

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title={offer.title}
        subtitle="Détail de l'offre"
        backHref="/developper/marketplace/offres"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content — 2/3 */}
        <div className="lg:col-span-2 space-y-5">
          <div className="flex items-center gap-3 flex-wrap">
            <span
              className="badge-glass text-xs flex items-center gap-1.5 border px-3 py-1"
              style={{ background: typeConf.bgColor, borderColor: `${typeConf.color}20`, color: typeConf.color }}
            >
              {typeConf.icon}
              {typeConf.label}
            </span>
            <span className="badge-glass text-xs">
              {offer.status}
            </span>
            <span className="text-[11px] text-[var(--text-tertiary)] flex items-center gap-1">
              <MaterialIcon name="calendar_today" size={11} />
              {formatDate(offer.created_at)}
            </span>
          </div>

          <div className="glass-card p-6 space-y-4">
            <h2 className="heading-section text-[15px]">Description</h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
              {offer.description || 'Aucune description fournie.'}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {offer.budget_range && (
              <div className="glass rounded-xl p-4">
                <span className="label-muted block mb-1">Budget</span>
                <span className="text-sm font-semibold text-[rgba(48,209,88,0.9)]">{offer.budget_range}</span>
              </div>
            )}
            {offer.duration_estimate && (
              <div className="glass rounded-xl p-4">
                <span className="label-muted block mb-1">Durée</span>
                <span className="text-sm font-medium text-[var(--text-primary)] flex items-center gap-1">
                  <MaterialIcon name="schedule" size={12} />
                  {offer.duration_estimate}
                </span>
              </div>
            )}
            <div className="glass rounded-xl p-4">
              <span className="label-muted block mb-1">Remote</span>
              <span className="text-sm font-medium text-[var(--text-primary)] flex items-center gap-1">
                {offer.remote_ok ? (
                  <><MaterialIcon name="wifi" size={12} className="text-emerald-500" /> Oui</>
                ) : (
                  <><MaterialIcon name="wifi_off" size={12} className="text-red-400" /> Non</>
                )}
              </span>
            </div>
            <div className="glass rounded-xl p-4">
              <span className="label-muted block mb-1">Candidatures</span>
              <span className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-1">
                <MaterialIcon name="chat" size={12} />
                {applications.length}
              </span>
            </div>
          </div>

          {offer.commission_rate && (
            <div className="glass rounded-xl p-4">
              <span className="label-muted block mb-1">Commission apporteur</span>
              <span className="text-sm font-semibold text-[rgba(255,159,10,0.9)]">{offer.commission_rate}%</span>
            </div>
          )}

          {offer.skills_needed && offer.skills_needed.length > 0 && (
            <div className="glass-card p-5 space-y-3">
              <h3 className="heading-section text-[14px]">Compétences recherchées</h3>
              <div className="flex flex-wrap gap-2">
                {offer.skills_needed.map((skill: string) => (
                  <span
                    key={skill}
                    className="badge-glass bg-[var(--accent-blue)] border border-[rgba(99,179,237,0.15)] text-[rgba(99,179,237,0.9)] text-xs flex items-center gap-1 px-3 py-1"
                  >
                    <MaterialIcon name="label" size={10} />
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {project && (
            <div className="glass-card p-5 space-y-2">
              <h3 className="heading-section text-[14px]">Projet lié</h3>
              <div className="flex items-center gap-3">
                <div className="glass rounded-xl p-3">
                  <MaterialIcon name="view_kanban" size={16} className="text-[var(--text-secondary)]" />
                </div>
                <div>
                  <span className="text-sm font-medium text-[var(--text-primary)]">{project.name}</span>
                  {project.clients?.name && (
                    <span className="text-[11px] text-[var(--text-tertiary)] block">
                      Client : {project.clients.name}
                    </span>
                  )}
                  {project.budget && (
                    <span className="text-[11px] text-[var(--text-tertiary)] block">
                      Budget : {project.budget.toLocaleString('fr-FR')} €
                    </span>
                  )}
                </div>
                <span className="badge-glass text-[10px] ml-auto">{project.status}</span>
              </div>
            </div>
          )}

          {isOwner && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <h2 className="heading-section text-[14px]">Candidatures reçues</h2>
                <span className="badge-glass text-[10px]">{applications.length}</span>
                <div className="flex-1 glass-divider" />
              </div>

              {applications.length === 0 ? (
                <div className="glass rounded-xl p-6 text-center">
                  <p className="text-sm text-[var(--text-tertiary)]">
                    Aucune candidature reçue pour le moment.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {applications.map((app) => (
                    <ApplicationCard
                      key={app.id}
                      application={app as Parameters<typeof ApplicationCard>[0]['application']}
                      isOwner={isOwner}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar — 1/3 */}
        <div className="space-y-5">
          {author && (
            <div className="glass-card p-5 space-y-4">
              <h3 className="heading-section text-[14px]">Publiée par</h3>
              <div className="flex items-center gap-3">
                <Avatar name={author.full_name} url={author.avatar_url} />
                <div>
                  <span className="text-sm font-medium text-[var(--text-primary)] block">
                    {author.full_name ?? 'Sans nom'}
                  </span>
                  <span className="text-[11px] text-[var(--text-tertiary)] block">
                    {author.email ?? '—'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {!isOwner && offer.status === 'Disponible' && (
            <ApplyPanel
              offerId={offer.id}
              offerTitle={offer.title}
              hasApplied={hasApplied}
            />
          )}

          {!isOwner && applications.length > 0 && (
            <div className="glass rounded-xl p-4">
              <div className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                <MaterialIcon name="person" size={12} />
                <span>{applications.length} candidature{applications.length > 1 ? 's' : ''} sur cette offre</span>
              </div>
            </div>
          )}

          {offer.status === 'Clôturée' && (
            <div className="glass rounded-xl p-4 border border-[rgba(0,0,0,0.04)]">
              <p className="text-xs text-[var(--text-tertiary)] text-center">
                Cette offre est clôturée et n&apos;accepte plus de candidatures.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
