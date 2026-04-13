import { createClient } from '@/lib/supabase/server'
import { getDeveloperProfileById } from '@/lib/actions/marketplace'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { ProposePanel } from './propose-panel'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

const ROLE_CONFIG: Record<string, { label: string; color: string; bgColor: string }> = {
  admin: { label: 'Admin', color: 'rgba(167,139,250,0.9)', bgColor: 'var(--accent-purple)' },
  dev:   { label: 'Développeur', color: 'rgba(99,179,237,0.9)', bgColor: 'var(--accent-blue)' },
  user:  { label: 'Utilisateur', color: 'rgba(255,159,10,0.9)', bgColor: 'var(--accent-amber)' },
}

const OFFER_TYPE_CONFIG: Record<string, { label: string; color: string; bgColor: string }> = {
  recherche_partenaire: { label: 'Partenaire', color: 'rgba(167,139,250,0.9)', bgColor: 'var(--accent-purple)' },
  projet_collaboratif:  { label: 'Projet collab', color: 'rgba(48,209,88,0.9)', bgColor: 'var(--accent-teal)' },
  cession:              { label: 'Cession', color: 'rgba(255,159,10,0.9)', bgColor: 'var(--accent-amber)' },
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(d))
}

function formatShortDate(d: string) {
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(d))
}

function Avatar({ name, url }: { name: string | null; url: string | null }) {
  if (url) {
    return <img src={url} alt={name ?? ''} className="w-16 h-16 rounded-full object-cover border-2 border-[var(--glass-border)]" />
  }
  const initials = name ? name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() : '?'
  return (
    <div className="w-16 h-16 rounded-full glass flex items-center justify-center text-lg font-semibold text-[var(--text-primary)]">
      {initials}
    </div>
  )
}

export default async function ProfilDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = createClient()

  const result = await getDeveloperProfileById(id)
  if (!result) notFound()

  const { profile, offers, applications } = result
  const currentUser = (await supabase.auth.getUser()).data.user
  const isSelf = currentUser?.id === profile.id

  const roleConf = ROLE_CONFIG[profile.role] ?? ROLE_CONFIG['user']
  const collabs = (profile.collaborations ?? []) as Array<{
    id: string
    commission_rate: number | null
    role: string | null
    created_at: string
    projects: { id: string; name: string; status: string; budget: number | null; client_id: string | null; clients: { name: string } | null } | null
  }>

  const avgCommission = collabs.length
    ? collabs.reduce((s, c) => s + (c.commission_rate ?? 0), 0) / collabs.length
    : 0

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title={profile.full_name ?? 'Sans nom'}
        subtitle="Profil développeur"
        backHref="/developper/marketplace/profils"
        action={
          isSelf ? (
            <Link href="/developper/profile" className="btn-glass text-sm flex items-center gap-2">
              <MaterialIcon name="person" size={14} />
              Modifier mon profil
            </Link>
          ) : undefined
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Collaborations" value={collabs.length} />
        <StatCard label="Offres publiées" value={offers.length} />
        <StatCard label="Candidatures" value={applications.length} />
        <StatCard
          label="Commission moy."
          value={avgCommission > 0 ? `${avgCommission.toFixed(1)}%` : '—'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content — 2/3 */}
        <div className="lg:col-span-2 space-y-5">
          {/* Informations */}
          <div className="glass-card p-6 space-y-4">
            <h2 className="heading-section text-[15px]">Informations</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <div className="glass rounded-lg p-2.5">
                  <MaterialIcon name="mail" size={14} className="text-[var(--text-secondary)]" />
                </div>
                <div>
                  <span className="label-muted block">Email</span>
                  <span className="text-sm text-[var(--text-primary)]">{profile.email ?? '—'}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="glass rounded-lg p-2.5">
                  <MaterialIcon name="shield" size={14} className="text-[var(--text-secondary)]" />
                </div>
                <div>
                  <span className="label-muted block">Rôle</span>
                  <span
                    className="badge-glass text-[11px] inline-flex items-center gap-1 border"
                    style={{ background: roleConf.bgColor, borderColor: `${roleConf.color}20`, color: roleConf.color }}
                  >
                    {roleConf.label}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="glass rounded-lg p-2.5">
                  <MaterialIcon name="calendar_today" size={14} className="text-[var(--text-secondary)]" />
                </div>
                <div>
                  <span className="label-muted block">Membre depuis</span>
                  <span className="text-sm text-[var(--text-primary)]">{formatDate(profile.created_at)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Collaborations */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center gap-3">
              <h2 className="heading-section text-[15px]">Collaborations</h2>
              <span className="badge-glass text-[10px]">{collabs.length}</span>
            </div>

            {collabs.length === 0 ? (
              <div className="glass rounded-xl p-5 text-center border border-[rgba(255,159,10,0.15)] bg-[var(--accent-amber)]">
                <MaterialIcon name="percent" size={20} className="mx-auto mb-2 text-[rgba(255,159,10,0.7)]" />
                <p className="text-xs text-[rgba(255,159,10,0.8)]">
                  Aucune collaboration pour le moment. Portfolio à valider avant toute cession.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {collabs.map((c) => (
                  <Link
                    key={c.id}
                    href={c.projects ? `/developper/projects/${c.projects.id}` : '#'}
                    className="flex items-center justify-between glass rounded-xl px-4 py-3 group hover:bg-[var(--glass-bg-hover)] transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="glass rounded-lg p-2 flex-shrink-0">
                        <MaterialIcon name="view_kanban" size={13} className="text-[var(--text-secondary)]" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-sm font-medium text-[var(--text-primary)] truncate block group-hover:text-[rgba(99,179,237,0.9)] transition-colors">
                          {c.projects?.name ?? '—'}
                        </span>
                        <span className="text-[11px] text-[var(--text-tertiary)]">
                          {c.projects?.clients?.name ? `Client : ${c.projects.clients.name}` : 'Projet interne'}
                          {c.role && ` · ${c.role}`}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      {c.commission_rate && (
                        <span className="text-xs text-[rgba(255,159,10,0.8)] font-medium">
                          {c.commission_rate}%
                        </span>
                      )}
                      {c.projects && <StatusBadge status={c.projects.status} />}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Offres publiées */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center gap-3">
              <h2 className="heading-section text-[15px]">Offres publiées</h2>
              <span className="badge-glass text-[10px]">{offers.length}</span>
            </div>

            {offers.length === 0 ? (
              <p className="text-sm text-[var(--text-tertiary)] text-center py-4">
                Aucune offre publiée.
              </p>
            ) : (
              <div className="space-y-2">
                {offers.map((offer) => {
                  const typeConf = OFFER_TYPE_CONFIG[offer.offer_type] ?? OFFER_TYPE_CONFIG['cession']
                  const appCount = Array.isArray(offer.offer_applications) ? offer.offer_applications.length : 0
                  return (
                    <Link
                      key={offer.id}
                      href={`/developper/marketplace/offres/${offer.id}`}
                      className="flex items-center justify-between glass rounded-xl px-4 py-3 group hover:bg-[var(--glass-bg-hover)] transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="glass rounded-lg p-2 flex-shrink-0">
                          <MaterialIcon name="layers" size={13} className="text-[var(--text-secondary)]" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-sm font-medium text-[var(--text-primary)] truncate block group-hover:text-[rgba(99,179,237,0.9)] transition-colors">
                            {offer.title}
                          </span>
                          <div className="flex items-center gap-2 text-[11px] text-[var(--text-tertiary)]">
                            <span>{formatShortDate(offer.created_at)}</span>
                            {appCount > 0 && (
                              <span className="flex items-center gap-0.5 text-[rgba(167,139,250,0.8)]">
                                <MaterialIcon name="chat" size={9} /> {appCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span
                          className="badge-glass text-[10px] border"
                          style={{ background: typeConf.bgColor, borderColor: `${typeConf.color}20`, color: typeConf.color }}
                        >
                          {typeConf.label}
                        </span>
                        <StatusBadge status={offer.status ?? 'Disponible'} />
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>

          {/* Candidatures envoyées */}
          {(isSelf || applications.length > 0) && (
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center gap-3">
                <h2 className="heading-section text-[15px]">
                  {isSelf ? 'Mes candidatures' : 'Candidatures envoyées'}
                </h2>
                <span className="badge-glass text-[10px]">{applications.length}</span>
              </div>

              {applications.length === 0 ? (
                <p className="text-sm text-[var(--text-tertiary)] text-center py-4">
                  Aucune candidature envoyée.
                </p>
              ) : (
                <div className="space-y-2">
                  {applications.map((app) => {
                    const offerRaw = app.marketplace_offers as unknown as { id: string; title: string; status: string; offer_type: string }[] | { id: string; title: string; status: string; offer_type: string } | null
                    const offer = Array.isArray(offerRaw) ? offerRaw[0] ?? null : offerRaw
                    return (
                      <Link
                        key={app.id}
                        href={offer ? `/developper/marketplace/offres/${offer.id}` : '#'}
                        className="flex items-center justify-between glass rounded-xl px-4 py-3 group hover:bg-[var(--glass-bg-hover)] transition-all"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="glass rounded-lg p-2 flex-shrink-0">
                            <MaterialIcon name="open_in_new" size={13} className="text-[var(--text-secondary)]" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-sm font-medium text-[var(--text-primary)] truncate block group-hover:text-[rgba(99,179,237,0.9)] transition-colors">
                              {offer?.title ?? '—'}
                            </span>
                            <span className="text-[11px] text-[var(--text-tertiary)]">
                              {formatShortDate(app.created_at)}
                            </span>
                          </div>
                        </div>
                        <StatusBadge status={app.status} />
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar — 1/3 */}
        <div className="space-y-5">
          {/* Profile card */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex flex-col items-center text-center gap-3">
              <Avatar name={profile.full_name} url={profile.avatar_url} />
              <div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  {profile.full_name ?? 'Sans nom'}
                </h3>
                <span className="text-[12px] text-[var(--text-tertiary)]">{profile.email}</span>
              </div>
              <span
                className="badge-glass text-[11px] border px-3 py-1"
                style={{ background: roleConf.bgColor, borderColor: `${roleConf.color}20`, color: roleConf.color }}
              >
                <MaterialIcon name="shield" size={10} className="inline mr-1" />
                {roleConf.label}
              </span>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--glass-border)]">
              <div className="text-center">
                <span className="text-base font-semibold text-[var(--text-primary)] block">{collabs.length}</span>
                <span className="text-[10px] text-[var(--text-tertiary)]">Collabs</span>
              </div>
              <div className="text-center">
                <span className="text-base font-semibold text-[var(--text-primary)] block">{offers.length}</span>
                <span className="text-[10px] text-[var(--text-tertiary)]">Offres</span>
              </div>
              <div className="text-center">
                <span className="text-base font-semibold text-[var(--text-primary)] block">
                  {avgCommission > 0 ? `${avgCommission.toFixed(0)}%` : '—'}
                </span>
                <span className="text-[10px] text-[var(--text-tertiary)]">Commiss.</span>
              </div>
            </div>
          </div>

          {/* Propose collaboration */}
          {!isSelf && (
            <ProposePanel targetDevName={profile.full_name ?? 'ce développeur'} />
          )}

          {/* Skills from offers */}
          {offers.length > 0 && (() => {
            const allSkills = offers.flatMap((o) => o.skills_needed ?? [])
            const uniqueSkills = Array.from(new Set(allSkills))
            if (uniqueSkills.length === 0) return null
            return (
              <div className="glass-card p-5 space-y-3">
                <h3 className="heading-section text-[13px]">Compétences</h3>
                <div className="flex flex-wrap gap-1.5">
                  {uniqueSkills.slice(0, 12).map((skill) => (
                    <span
                      key={skill}
                      className="badge-glass bg-[var(--accent-blue)] border border-[rgba(99,179,237,0.12)] text-[rgba(99,179,237,0.8)] text-[10px]"
                    >
                      {skill}
                    </span>
                  ))}
                  {uniqueSkills.length > 12 && (
                    <span className="badge-glass text-[10px] text-[var(--text-tertiary)]">
                      +{uniqueSkills.length - 12}
                    </span>
                  )}
                </div>
              </div>
            )
          })()}
        </div>
      </div>
    </div>
  )
}
