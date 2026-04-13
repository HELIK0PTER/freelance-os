import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getContact } from '@/lib/actions/contacts'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { CopyButton } from '@/components/ui/copy-button'

export default async function ContactDetailPage({
  params,
}: {
  params: { id: string }
}) {
  let contact: Awaited<ReturnType<typeof getContact>>
  try {
    contact = await getContact(params.id)
  } catch {
    notFound()
  }

  const client = contact.clients as { id: string; name: string; type: string | null; website: string | null } | null
  const tickets = (contact.tickets ?? []) as { id: string; title: string; status: string | null; priority: string | null; created_at: string }[]
  const openTickets = tickets.filter((t) => t.status !== 'Terminé' && t.status !== 'Annulé').length

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={`${contact.first_name} ${contact.last_name ?? ''}`}
        backHref="/developper/crm/contacts"
        action={
          contact.is_portal_linked ? (
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[rgba(52,211,153,0.1)] text-[rgba(52,211,153,0.9)] text-xs font-medium border border-[rgba(52,211,153,0.2)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[rgba(52,211,153,0.9)] animate-pulse" />
              Portail actif
            </span>
          ) : (
            <button className="btn-glass px-3 py-1.5 text-xs">Inviter au portail</button>
          )
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Tickets" value={tickets.length} />
        <StatCard label="Tickets ouverts" value={openTickets} />
        <StatCard label="Rôle" value={contact.role ?? '—'} />
      </div>

      {/* Informations */}
      <div className="glass-card p-5">
        <h2 className="heading-section mb-4">Informations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <MaterialIcon name="mail" size={14} />
            <a href={`mailto:${contact.email}`} className="hover:text-[rgba(99,179,237,1)] transition-colors">
              {contact.email}
            </a>
            <CopyButton value={contact.email} />
          </div>
          {contact.phone && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="phone" size={14} />
              <a href={`tel:${contact.phone}`} className="hover:text-[rgba(99,179,237,1)] transition-colors">
                {contact.phone}
              </a>
              <CopyButton value={contact.phone} />
            </div>
          )}
          {client && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="business" size={14} />
              <Link
                href={`/developper/crm/clients/${client.id}`}
                className="hover:text-[rgba(99,179,237,1)] transition-colors"
              >
                {client.name}
              </Link>
              {client.type && (
                <span className="badge-glass text-[10px]">{client.type}</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Tickets */}
      <div className="glass-card p-5">
        <h2 className="heading-section mb-4">Tickets ({tickets.length})</h2>
        {tickets.length === 0 ? (
          <p className="text-[var(--text-tertiary)] text-sm">Aucun ticket</p>
        ) : (
          <div className="space-y-2">
            {tickets.map((ticket) => (
              <div
                key={ticket.id}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--glass-bg-hover)] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <MaterialIcon name="confirmation_number" size={14} className="text-[var(--text-tertiary)] flex-shrink-0" />
                  <span className="text-[var(--text-primary)] text-sm">{ticket.title}</span>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  {ticket.priority && (
                    <span className="text-xs text-[var(--text-tertiary)]">{ticket.priority}</span>
                  )}
                  <StatusBadge status={ticket.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
