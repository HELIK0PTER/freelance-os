import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getClient, getClientsForMerge } from '@/lib/actions/clients'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { CopyButton } from '@/components/ui/copy-button'
import { MergeClientPanel } from './merge-client-panel'

export default async function ClientDetailPage({
  params,
}: {
  params: { id: string }
}) {
  let client: Awaited<ReturnType<typeof getClient>>
  let allClients: Awaited<ReturnType<typeof getClientsForMerge>> = []
  try {
    ;[client, allClients] = await Promise.all([
      getClient(params.id),
      getClientsForMerge(),
    ])
  } catch {
    notFound()
  }

  const contacts = client.contacts ?? []
  const projects = client.projects ?? []
  const finances = client.finances ?? []
  const totalRevenue = finances
    .filter((f: { status: string | null }) => f.status === 'Payé')
    .reduce((s: number, f: { amount: number | null }) => s + (f.amount ?? 0), 0)
  const pendingRevenue = finances
    .filter((f: { status: string | null }) => f.status === 'En attente')
    .reduce((s: number, f: { amount: number | null }) => s + (f.amount ?? 0), 0)

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={client.name}
        backHref="/developper/crm/clients"
        action={
          <div className="flex items-center gap-3">
            <MergeClientPanel
              currentClient={{ id: client.id, name: client.name }}
              allClients={allClients}
            />
            <StatusBadge status={client.status} />
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Contacts" value={contacts.length} />
        <StatCard label="Projets" value={projects.length} />
        <StatCard label="Revenus" value={`${totalRevenue.toLocaleString('fr-FR')} €`} />
        <StatCard label="En attente" value={`${pendingRevenue.toLocaleString('fr-FR')} €`} />
      </div>

      {/* Client info */}
      <div className="glass-card p-5">
        <h2 className="heading-section mb-4">Informations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          {client.type && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="person" size={14} /> {client.type}
            </div>
          )}
          {client.website && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="language" size={14} />
              <a href={client.website} target="_blank" rel="noopener noreferrer" className="hover:text-[rgba(99,179,237,1)] transition-colors">
                {client.website.replace(/^https?:\/\//, '')}
              </a>
              <CopyButton value={client.website} />
            </div>
          )}
          {client.company_email && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="mail" size={14} />
              <a href={`mailto:${client.company_email}`} className="hover:text-[rgba(99,179,237,1)] transition-colors">
                {client.company_email}
              </a>
              <CopyButton value={client.company_email} />
            </div>
          )}
          {client.preferred_network && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="phone" size={14} /> {client.preferred_network}
              {client.communication_link && (
                <a 
                  href={client.communication_link} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="ml-1 px-2 py-0.5 rounded-full bg-[rgba(255,255,255,0.1)] text-xs hover:bg-[rgba(99,179,237,0.2)] transition-colors"
                >
                  Ouvrir
                </a>
              )}
            </div>
          )}
          {client.last_contact_date && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <span className="text-xs uppercase tracking-wider opacity-60">Dernier contact:</span>
              {new Date(client.last_contact_date).toLocaleDateString('fr-FR')}
            </div>
          )}
          {client.notes && (
            <div className="col-span-2 text-[var(--text-secondary)]">{client.notes}</div>
          )}
        </div>
      </div>

      {/* Contacts */}
      <div className="glass-card p-5">
        <h2 className="heading-section mb-4">Contacts ({contacts.length})</h2>
        {contacts.length === 0 ? (
          <p className="text-[var(--text-tertiary)] text-sm">Aucun contact</p>
        ) : (
          <div className="space-y-2">
            {contacts.map((contact: { id: string; first_name: string; last_name: string | null; email: string; phone: string | null; role: string | null; is_portal_linked: boolean | null }) => (
              <div key={contact.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--glass-bg-hover)] transition-colors">
                <div>
                  <span className="text-[var(--text-primary)] font-medium">
                    {contact.first_name} {contact.last_name || ''}
                  </span>
                  {contact.role && <span className="text-[var(--text-tertiary)] text-xs ml-2">({contact.role})</span>}
                  {contact.is_portal_linked && (
                    <span className="ml-2 px-1.5 py-0.5 rounded-full bg-[rgba(52,211,153,0.1)] text-[rgba(52,211,153,0.9)] text-[10px] uppercase tracking-wider font-medium shrink-0">
                      Connecté
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4 text-sm text-[var(--text-secondary)]">
                  <span className="flex items-center gap-1"><MaterialIcon name="mail" size={12} /> {contact.email} <CopyButton value={contact.email} size={11} /></span>
                  {contact.phone && <span className="flex items-center gap-1"><MaterialIcon name="phone" size={12} /> {contact.phone} <CopyButton value={contact.phone} size={11} /></span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Projects */}
      <div className="glass-card p-5">
        <h2 className="heading-section mb-4">Projets ({projects.length})</h2>
        {projects.length === 0 ? (
          <p className="text-[var(--text-tertiary)] text-sm">Aucun projet</p>
        ) : (
          <div className="space-y-2">
            {projects.map((project: { id: string; name: string; status: string | null; budget: number | null; tickets: { id: string }[]; tasks: { id: string }[] }) => (
              <Link
                key={project.id}
                href={`/developper/projects/${project.id}`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--glass-bg-hover)] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-[var(--text-primary)] font-medium">{project.name}</span>
                  <StatusBadge status={project.status} />
                </div>
                <div className="flex items-center gap-4 text-sm text-[var(--text-secondary)]">
                  <span>{(project.tickets ?? []).length} tickets</span>
                  <span>{(project.tasks ?? []).length} tâches</span>
                  {project.budget && <span>{project.budget.toLocaleString('fr-FR')} €</span>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Finances */}
      <div className="glass-card p-5">
        <h2 className="heading-section mb-4">Finances ({finances.length})</h2>
        {finances.length === 0 ? (
          <p className="text-[var(--text-tertiary)] text-sm">Aucune transaction</p>
        ) : (
          <div className="glass-card overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[rgba(0,0,0,0.04)]">
                  <th className="label-muted px-4 py-2">Type</th>
                  <th className="label-muted px-4 py-2">Montant</th>
                  <th className="label-muted px-4 py-2">Statut</th>
                  <th className="label-muted px-4 py-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {finances.map((f: { id: string; type: string | null; amount: number | null; status: string | null; issued_at: string | null }) => (
                  <tr key={f.id} className="border-b border-[rgba(0,0,0,0.04)]">
                    <td className="px-4 py-2 text-[var(--text-primary)]">{f.type ?? '—'}</td>
                    <td className="px-4 py-2 text-[var(--text-primary)]">{f.amount?.toLocaleString('fr-FR')} €</td>
                    <td className="px-4 py-2"><StatusBadge status={f.status} /></td>
                    <td className="px-4 py-2 text-[var(--text-secondary)]">{f.issued_at ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
