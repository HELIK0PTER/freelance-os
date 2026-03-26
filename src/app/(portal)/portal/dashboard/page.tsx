import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { StatCard } from '@/components/ui/StatCard'
import { Send, TicketCheck, FolderKanban } from 'lucide-react'

type Ticket = {
  id: string
  status: string | null
}

export default async function PortalDashboardPage() {
  const supabase = createClient()

  const [projectsResult, ticketsResult] = await Promise.all([
    supabase.from('projects').select('id', { count: 'exact', head: true }),
    supabase.from('tickets').select('id, status'),
  ])

  const projectCount = projectsResult.count ?? 0
  const tickets = (ticketsResult.data ?? []) as Ticket[]

  const openTickets = tickets.filter(
    (t) => t.status !== 'Terminé' && t.status !== 'Annulé'
  ).length
  const closedTickets = tickets.filter(
    (t) => t.status === 'Terminé'
  ).length

  const quickLinks = [
    {
      href: '/portal/submit',
      label: 'Soumettre un ticket',
      description: 'Signaler un bug ou demander une modification',
      icon: Send,
    },
    {
      href: '/portal/tickets',
      label: 'Mes tickets',
      description: 'Suivre vos demandes en cours',
      icon: TicketCheck,
    },
    {
      href: '/portal/projects',
      label: 'Mes projets',
      description: 'Consulter vos projets actifs',
      icon: FolderKanban,
    },
  ]

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="heading-display text-[28px]">Mon espace</h1>
        <p className="text-[var(--text-secondary)] mt-1">
          Bienvenue sur votre tableau de bord client.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Projets" value={projectCount} />
        <StatCard label="Tickets ouverts" value={openTickets} />
        <StatCard label="Tickets terminés" value={closedTickets} />
      </div>

      <div>
        <h2 className="heading-section text-[16px] mb-4">Accès rapide</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {quickLinks.map((link) => (
            <Link key={link.href} href={link.href} className="block">
              <div className="glass-card glass-wet p-5 h-full transition-all duration-200 hover:-translate-y-0.5">
                <link.icon
                  size={20}
                  className="text-[var(--text-tertiary)] mb-3"
                  strokeWidth={1.5}
                />
                <p className="text-[var(--text-primary)] font-medium text-[14px]">
                  {link.label}
                </p>
                <p className="text-[var(--text-tertiary)] text-[12px] mt-1">
                  {link.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
