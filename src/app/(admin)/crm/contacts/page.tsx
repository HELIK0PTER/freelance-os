import Link from 'next/link'
import { getContacts } from '@/lib/actions/contacts'
import { getClients } from '@/lib/actions/clients'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { ContactFormPanel } from './contact-form-panel'
import { Mail, Phone } from 'lucide-react'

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
        <div className="glass-card overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[rgba(255,255,255,0.05)]">
                <th className="label-muted px-5 py-3">Nom</th>
                <th className="label-muted px-5 py-3">Email</th>
                <th className="label-muted px-5 py-3">Téléphone</th>
                <th className="label-muted px-5 py-3">Rôle</th>
                <th className="label-muted px-5 py-3">Client</th>
                <th className="label-muted px-5 py-3 text-right">Espace Client</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((contact) => (
                <tr
                  key={contact.id}
                  className="border-b border-[rgba(255,255,255,0.03)] hover:bg-[var(--glass-bg-hover)] transition-colors"
                >
                  <td className="px-5 py-3 text-[var(--text-primary)] font-medium">
                    {contact.first_name} {contact.last_name || ''}
                  </td>
                  <td className="px-5 py-3">
                    <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                      <Mail size={13} /> {contact.email}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    {contact.phone ? (
                      <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                        <Phone size={13} /> {contact.phone}
                      </span>
                    ) : (
                      <span className="text-[var(--text-tertiary)]">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-[var(--text-secondary)]">{contact.role ?? '—'}</td>
                  <td className="px-5 py-3">
                    {contact.clients ? (
                      <Link
                        href={`/crm/${(contact.clients as { id: string; name: string }).id}`}
                        className="text-[rgba(99,179,237,0.9)] hover:text-[rgba(99,179,237,1)] transition-colors"
                      >
                        {(contact.clients as { id: string; name: string }).name}
                      </Link>
                    ) : (
                      <span className="text-[var(--text-tertiary)]">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-right">
                    {contact.is_portal_linked ? (
                      <div className="flex items-center justify-end gap-1.5 text-[rgba(52,211,153,0.9)] text-sm">
                        <span className="w-2 h-2 rounded-full bg-[rgba(52,211,153,0.9)] animate-pulse" />
                        Lié
                      </div>
                    ) : (
                      <button className="btn-glass px-3 py-1.5 text-xs hover:bg-[var(--glass-bg-hover)]">
                        Inviter
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
