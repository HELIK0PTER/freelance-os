import { getDashboardStats } from '@/lib/actions/dashboard'

export default async function DashboardPage() {
  const stats = await getDashboardStats()

  const cards = [
    { label: 'Clients', value: stats.clients },
    { label: 'Projets', value: stats.projects },
    { label: 'Tickets', value: stats.tickets },
    { label: 'Revenus', value: `${stats.revenue} €` }
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="heading-display text-[28px]">Dashboard</h1>
      <p className="text-[var(--text-secondary)]">
        Voici un aperçu de votre activité sur Freelance OS.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="glass-card glass-wet p-5">
            <span className="label-muted">{card.label}</span>
            <div className="heading-display text-[28px] mt-2">{card.value}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
