import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { StatCard } from '@/components/ui/StatCard'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

type Ticket = {
  id: string
  status: string | null
}

export default async function PortalDashboardPage() {
  const supabase = createClient()

  // Vérification de l'existence d'un contact lié (user_id OU email — migration 008)
  const { data: { user } } = await supabase.auth.getUser()

  let hasContact = false
  if (user) {
    const { data } = await supabase
      .from('contacts')
      .select('id')
      .or(`user_id.eq.${user.id},email.eq.${user.email ?? ''}`)
      .limit(1)
      .maybeSingle()
    hasContact = data !== null
  }

  if (!hasContact) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div>
          <h1 className="heading-display text-[28px]">Mon espace</h1>
          <p className="text-[var(--text-secondary)] mt-1">Bienvenue sur votre tableau de bord client.</p>
        </div>
        <div className="glass-card p-10 flex flex-col items-center text-center gap-4">
          <div className="glass w-14 h-14 rounded-2xl flex items-center justify-center mx-auto">
            <MaterialIcon name="view_kanban" size={24} className="text-[var(--text-tertiary)]" />
          </div>
          <p className="text-[var(--text-primary)] font-medium">Aucun projet associé à votre compte</p>
          <p className="text-[var(--text-secondary)] text-sm max-w-sm">
            Votre espace client n&apos;est pas encore configuré.
            Contactez-nous pour lier votre compte à vos projets.
          </p>
        </div>
      </div>
    )
  }

  // RLS gère le filtrage (via user_id OU email — migration 008)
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
      icon: 'send',
    },
    {
      href: '/portal/tickets',
      label: 'Mes tickets',
      description: 'Suivre vos demandes en cours',
      icon: 'task_alt',
    },
    {
      href: '/portal/projects',
      label: 'Mes projets',
      description: 'Consulter vos projets actifs',
      icon: 'view_kanban',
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
                <MaterialIcon
                  name={link.icon}
                  size={20}
                  className="text-[var(--text-tertiary)] mb-3"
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
