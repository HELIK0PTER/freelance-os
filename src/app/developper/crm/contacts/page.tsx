import Link from 'next/link'
import { getContacts } from '@/lib/actions/contacts'
import { getClients } from '@/lib/actions/clients'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { GlassTable } from '@/components/ui/GlassTable'
import { ContactFormPanel } from './contact-form-panel'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { CopyButton } from '@/components/ui/copy-button'

export default async function ContactsPage() {
  let contacts: Awaited<ReturnType<typeof getContacts>> = []
  let clients: { id: string; name: string }[] = []
  try {
    contacts = await getContacts()
    const allClients = await getClients()
    clients = allClients.map((c) => ({ id: c.id, name: c.name }))
  } catch {
    // Supabase not configured
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Contacts"
        subtitle={`${contacts.length} contact${contacts.length > 1 ? 's' : ''}`}
        action={<ContactFormPanel clients={clients} />}
      />

      {contacts.length === 0 ? (
        <EmptyState message="Aucun contact. Ajoutez votre premier contact." />
      ) : (
        <GlassTable
          data={contacts}
          rowKey={(contact) => contact.id}
          columns={[
            {
              key: 'name',
              header: 'Nom',
              render: (contact) => (
                <span className="text-[var(--text-primary)] font-medium">
                  {contact.first_name} {contact.last_name || ''}
                </span>
              ),
            },
            {
              key: 'email',
              header: 'Email',
              render: (contact) => (
                <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                  <MaterialIcon name="mail" size={13} /> {contact.email}
                  <CopyButton value={contact.email} />
                </span>
              ),
            },
            {
              key: 'phone',
              header: 'Téléphone',
              render: (contact) =>
                contact.phone ? (
                  <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                    <MaterialIcon name="phone" size={13} /> {contact.phone}
                    <CopyButton value={contact.phone} />
                  </span>
                ) : (
                  <span className="text-[var(--text-tertiary)]">—</span>
                ),
            },
            {
              key: 'role',
              header: 'Rôle',
              render: (contact) => (
                <span className="text-[var(--text-secondary)]">{contact.role ?? '—'}</span>
              ),
            },
            {
              key: 'client',
              header: 'Client',
              render: (contact) =>
                contact.clients ? (
                  <Link
                    href={`/developper/crm/clients/${(contact.clients as { id: string; name: string }).id}`}
                    className="text-[rgba(99,179,237,0.9)] hover:text-[rgba(99,179,237,1)] transition-colors"
                  >
                    {(contact.clients as { id: string; name: string }).name}
                  </Link>
                ) : (
                  <span className="text-[var(--text-tertiary)]">—</span>
                ),
            },
            {
              key: 'portal',
              header: 'Espace Client',
              className: 'text-right',
              render: (contact) =>
                contact.is_portal_linked ? (
                  ('profile_role' in contact && contact.profile_role === 'admin') ? (
                    <span className="badge-glass px-3 py-1 text-xs text-[rgba(175,82,222,0.9)] border border-[rgba(175,82,222,0.25)] bg-[rgba(175,82,222,0.08)]">
                      Compte dev
                    </span>
                  ) : (
                    <span className="badge-glass px-3 py-1 text-xs text-[rgba(52,211,153,0.9)] border border-[rgba(52,211,153,0.25)] bg-[rgba(52,211,153,0.08)]">
                      Compte client
                    </span>
                  )
                ) : (
                  <button className="btn-glass px-3 py-1.5 text-xs hover:bg-[var(--glass-bg-hover)]">
                    Inviter
                  </button>
                ),
            },
          ]}
        />
      )}
    </div>
  )
}
