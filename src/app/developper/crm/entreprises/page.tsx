import { getEntreprises } from '@/lib/actions/entreprises'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { EntrepriseFormPanel } from './entreprise-form-panel'
import { Building2, ExternalLink, Users } from 'lucide-react'
import Link from 'next/link'

export default async function EntreprisesPage() {
  const entreprises = await getEntreprises()

  // Group by type
  const byType: Record<string, typeof entreprises> = {}
  entreprises.forEach((e) => {
    const key = e.type ?? 'Autre'
    if (!byType[key]) byType[key] = []
    byType[key].push(e)
  })

  const typeOrder = ['Agence', 'PME', 'TPE/Startup', 'Freelance', 'Particulier', 'Autre']
  const sortedTypes = typeOrder.filter((t) => byType[t]?.length > 0)

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title="Entreprises"
        subtitle={`${entreprises.length} entreprise${entreprises.length > 1 ? 's' : ''} dans votre réseau`}
        action={<EntrepriseFormPanel />}
      />

      {entreprises.length === 0 ? (
        <EmptyState message="Aucune entreprise. Créez votre première entreprise pour commencer." />
      ) : (
        <div className="space-y-8">
          {sortedTypes.map((type) => (
            <section key={type}>
              <div className="flex items-center gap-3 mb-3">
                <h2 className="heading-section text-[13px]">{type}</h2>
                <span className="badge-glass text-[10px]">{byType[type].length}</span>
                <div className="flex-1 glass-divider" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {byType[type].map((e) => (
                  <Link
                    key={e.id}
                    href={`/developper/crm/entreprises/${e.id}`}
                    className="glass-card glass-wet p-4 group flex flex-col gap-3 hover:-translate-y-0.5 transition-transform"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="glass rounded-lg p-2 flex-shrink-0">
                          <Building2 size={14} className="text-[var(--text-secondary)]" />
                        </div>
                        <span className="font-semibold text-sm text-[var(--text-primary)] leading-snug">
                          {e.name}
                        </span>
                      </div>
                      {e.website && (
                        <a
                          href={e.website.startsWith('http') ? e.website : `https://${e.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(ev) => ev.stopPropagation()}
                          className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors flex-shrink-0"
                        >
                          <ExternalLink size={13} />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-[11px] text-[var(--text-secondary)]">
                      <span className="flex items-center gap-1">
                        <Users size={10} />
                        {e._clientsCount} client{e._clientsCount > 1 ? 's' : ''}
                      </span>
                      {e.email && (
                        <span className="truncate">{e.email}</span>
                      )}
                    </div>

                    {e.siret && (
                      <span className="badge-glass text-[10px] self-start">SIRET: {e.siret}</span>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
