import { createClient } from '@/lib/supabase/server'
import { StatCard } from '@/components/ui/StatCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import Link from 'next/link'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

const TYPE_LABELS: Record<string, { label: string; color: string; bgColor: string }> = {
  recherche_partenaire: { label: 'Partenaire', color: 'rgba(167,139,250,0.9)', bgColor: 'var(--accent-purple)' },
  projet_collaboratif:  { label: 'Projet collab', color: 'rgba(48,209,88,0.9)', bgColor: 'var(--accent-teal)' },
  cession:              { label: 'Cession', color: 'rgba(255,159,10,0.9)', bgColor: 'var(--accent-amber)' },
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(d))
}

export default async function MarketplaceDashboard() {
  const supabase = createClient()

  const [offersRes, collabsRes] = await Promise.all([
    supabase
      .from('marketplace_offers')
      .select('*, profiles:created_by(id, full_name, email), projects:project_id(id, name), offer_applications(id)')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('collaborations')
      .select('*, projects(id, name, budget)')
      .order('created_at', { ascending: false }),
  ])

  const offers = offersRes.data ?? []
  const collabs = collabsRes.data ?? []

  const availableCount = offers.filter((o) => o.status === 'Disponible').length
  const inProgressCount = offers.filter((o) => o.status === 'En cours').length
  const totalCommissions = collabs.reduce((sum, c) => {
    const budget = (c.projects as { budget?: number | null })?.budget ?? 0
    const rate = c.commission_rate ?? 0
    return sum + (budget * rate) / 100
  }, 0)

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="heading-display text-3xl mb-1">Marketplace</h1>
        <p className="text-[var(--text-secondary)]">
          Cessions de devis · Collaboration Dev-to-Dev
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Offres disponibles" value={availableCount} href="/developper/marketplace/offres" />
        <StatCard label="Cessions en cours" value={inProgressCount} />
        <StatCard label="Collaborations" value={collabs.length} href="/developper/marketplace/profils" />
        <StatCard label="Commissions estimées" value={`${totalCommissions.toLocaleString('fr-FR')} \u20AC`} />
      </div>

      <section>
        <h2 className="heading-section mb-4">Accès rapides</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/developper/marketplace/offres" className="glass-wet glass-card p-5 group transition-all hover:-translate-y-1">
            <MaterialIcon name="layers" size={24} className="mb-3 text-[var(--text-secondary)] group-hover:text-[rgba(99,179,237,1)] transition-colors" />
            <h3 className="font-semibold text-sm mb-1">Offres & Cessions</h3>
            <p className="text-xs text-[var(--text-tertiary)]">Parcourir et publier des offres de collaboration</p>
          </Link>
          <Link href="/developper/marketplace/profils" className="glass-wet glass-card p-5 group transition-all hover:-translate-y-1">
            <MaterialIcon name="group" size={24} className="mb-3 text-[var(--text-secondary)] group-hover:text-[rgba(52,211,153,0.9)] transition-colors" />
            <h3 className="font-semibold text-sm mb-1">Profils Développeurs</h3>
            <p className="text-xs text-[var(--text-tertiary)]">Annuaire du réseau et historique de collaborations</p>
          </Link>
          <Link href="/developper/marketplace/offres" className="glass-wet glass-card p-5 group transition-all hover:-translate-y-1">
            <MaterialIcon name="swap_horiz" size={24} className="mb-3 text-[var(--text-secondary)] group-hover:text-[rgba(167,139,250,0.9)] transition-colors" />
            <h3 className="font-semibold text-sm mb-1">Céder un devis</h3>
            <p className="text-xs text-[var(--text-tertiary)]">Proposer un projet à un autre développeur</p>
          </Link>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="heading-section">Activité récente</h2>
          <Link
            href="/developper/marketplace/offres"
            className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 transition-colors"
          >
            Tout voir <MaterialIcon name="chevron_right" size={12} />
          </Link>
        </div>

        {offers.length === 0 ? (
          <div className="glass rounded-xl p-8 text-center">
            <MaterialIcon name="handshake" size={32} className="mx-auto mb-3 text-[var(--text-tertiary)]" />
            <p className="text-sm text-[var(--text-secondary)] mb-3">Aucune offre publiée pour le moment.</p>
            <Link href="/developper/marketplace/offres" className="btn-glass btn-primary inline-flex items-center gap-2 text-sm">
              <MaterialIcon name="layers" size={14} />
              Créer une offre
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {offers.map((offer) => {
              const project = offer.projects as { id: string; name: string } | null
              const profile = offer.profiles as { id: string; full_name: string | null; email: string | null } | null
              const typeConf = TYPE_LABELS[offer.offer_type] ?? TYPE_LABELS['cession']
              const appCount = Array.isArray(offer.offer_applications) ? offer.offer_applications.length : 0

              return (
                <Link
                  key={offer.id}
                  href={`/developper/marketplace/offres/${offer.id}`}
                  className="glass-card glass-wet p-4 flex items-center gap-4 group transition-all hover:-translate-y-0.5"
                >
                  <div className="glass rounded-xl p-3 flex-shrink-0">
                    <MaterialIcon name="layers" size={15} className="text-[var(--text-secondary)]" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-sm text-[var(--text-primary)] truncate group-hover:text-[rgba(99,179,237,0.9)] transition-colors">
                        {offer.title}
                      </span>
                      <span
                        className="badge-glass text-[10px] flex-shrink-0 border"
                        style={{ background: typeConf.bgColor, borderColor: `${typeConf.color}20`, color: typeConf.color }}
                      >
                        {typeConf.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-[var(--text-tertiary)]">
                      {project && (
                        <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                          <MaterialIcon name="view_kanban" size={10} />
                          {project.name}
                        </span>
                      )}
                      {profile && <span>par {profile.full_name ?? profile.email}</span>}
                      <span>{formatDate(offer.created_at)}</span>
                      {appCount > 0 && (
                        <span className="flex items-center gap-1 text-[rgba(167,139,250,0.8)]">
                          <MaterialIcon name="chat" size={10} />
                          {appCount}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <StatusBadge status={offer.status} />
                    <MaterialIcon name="chevron_right" size={14} className="text-[var(--text-tertiary)] group-hover:text-[var(--text-secondary)] transition-colors" />
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
