import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getEntreprise } from '@/lib/actions/entreprises'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

export default async function EntrepriseDetailPage({
  params,
}: {
  params: { id: string }
}) {
  let entreprise: Awaited<ReturnType<typeof getEntreprise>>
  try {
    entreprise = await getEntreprise(params.id)
  } catch {
    notFound()
  }

  type ClientRow = {
    id: string
    name: string
    status: string | null
    type: string | null
    contacts: { id: string }[]
    projects: { id: string }[]
  }

  const clients = (entreprise.clients ?? []) as ClientRow[]
  const totalContacts = clients.reduce((acc, c) => acc + (Array.isArray(c.contacts) ? c.contacts.length : 0), 0)
  const totalProjects = clients.reduce((acc, c) => acc + (Array.isArray(c.projects) ? c.projects.length : 0), 0)

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title={entreprise.name}
        backHref="/developper/crm/entreprises"
        action={
          entreprise.type ? (
            <span className="badge-glass">{entreprise.type}</span>
          ) : undefined
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Clients" value={clients.length} />
        <StatCard label="Contacts" value={totalContacts} />
        <StatCard label="Projets" value={totalProjects} />
      </div>

      {/* Informations */}
      <div className="glass-card p-5">
        <h2 className="heading-section mb-4">Informations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          {entreprise.website && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="language" size={14} className="flex-shrink-0 opacity-50" />
              <a
                href={entreprise.website.startsWith('http') ? entreprise.website : `https://${entreprise.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--text-primary)] transition-colors truncate"
              >
                {entreprise.website}
              </a>
            </div>
          )}
          {entreprise.email && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="mail" size={14} className="flex-shrink-0 opacity-50" />
              <a href={`mailto:${entreprise.email}`} className="hover:text-[var(--text-primary)] transition-colors">
                {entreprise.email}
              </a>
            </div>
          )}
          {entreprise.phone && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="phone" size={14} className="flex-shrink-0 opacity-50" />
              <a href={`tel:${entreprise.phone}`} className="hover:text-[var(--text-primary)] transition-colors">
                {entreprise.phone}
              </a>
            </div>
          )}
          {entreprise.address && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="location_on" size={14} className="flex-shrink-0 opacity-50" />
              <span>{entreprise.address}</span>
            </div>
          )}
          {entreprise.siret && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="description" size={14} className="flex-shrink-0 opacity-50" />
              <span>SIRET: {entreprise.siret}</span>
            </div>
          )}
        </div>
        {entreprise.notes && (
          <div className="mt-4 pt-4 border-t border-[var(--glass-border)]">
            <span className="label-muted block mb-2">Notes</span>
            <p className="text-sm text-[var(--text-secondary)] whitespace-pre-wrap">{entreprise.notes}</p>
          </div>
        )}
      </div>

      {/* Clients liés */}
      <div className="glass-card p-5">
        <h2 className="heading-section mb-4">
          <MaterialIcon name="group" size={14} className="inline mr-2 opacity-60" />
          Clients ({clients.length})
        </h2>
        {clients.length === 0 ? (
          <p className="text-[var(--text-tertiary)] text-sm">
            Aucun client lié à cette entreprise.
          </p>
        ) : (
          <div className="space-y-2">
            {clients.map((client) => (
              <Link
                key={client.id}
                href={`/developper/crm/clients/${client.id}`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--glass-bg-hover)] transition-colors"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="text-[var(--text-primary)] font-medium text-sm">{client.name}</span>
                  <div className="flex items-center gap-3 text-[11px] text-[var(--text-tertiary)]">
                    <span className="flex items-center gap-1">
                      <MaterialIcon name="group" size={9} />
                      {Array.isArray(client.contacts) ? client.contacts.length : 0} contacts
                    </span>
                    <span className="flex items-center gap-1">
                      <MaterialIcon name="view_kanban" size={9} />
                      {Array.isArray(client.projects) ? client.projects.length : 0} projets
                    </span>
                  </div>
                </div>
                <StatusBadge status={client.status} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
