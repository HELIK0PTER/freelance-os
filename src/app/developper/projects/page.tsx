import { createClient } from '@/lib/supabase/server'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import Link from 'next/link'
import { ProjectFormPanel } from './_components/project-form-panel'

export default async function ProjectsDashboard() {
  const supabase = createClient()
  
  // In a real app, we would aggregate more complex metrics
  const [projectsRes, clientsProjRes, persoProjRes] = await Promise.all([
    supabase.from('projects').select('id', { count: 'exact', head: true }),
    supabase.from('projects').select('id', { count: 'exact', head: true }).not('client_id', 'is', null),
    supabase.from('projects').select('id', { count: 'exact', head: true }).is('client_id', null)
  ])

  const total = projectsRes.count || 0
  const totalClients = clientsProjRes.count || 0
  const totalPerso = persoProjRes.count || 0

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-500">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="heading-display text-3xl mb-1">Projets</h1>
          <p className="text-[var(--text-secondary)]">
            Vue d&apos;ensemble de votre parc de projets.
          </p>
        </div>
        <div>
          <ProjectFormPanel />
        </div>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="glass-card p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="label-muted">Projets Actifs</span>
            <MaterialIcon name="view_kanban" size={16} className="opacity-50" />
          </div>
          <span className="heading-display text-4xl">{total}</span>
        </div>
        
        <div className="glass-card p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="label-muted">Projets Clients</span>
            <MaterialIcon name="account_balance_wallet" size={16} className="opacity-50" />
          </div>
          <span className="heading-display text-4xl">{totalClients}</span>
        </div>

        <div className="glass-card p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="label-muted">Projets Perso</span>
            <MaterialIcon name="check_box" size={16} className="opacity-50" />
          </div>
          <span className="heading-display text-4xl">{totalPerso}</span>
        </div>
      </div>

      {/* Quick Access */}
      <h2 className="heading-section mb-4">Accès Rapides</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/developper/projects/all" className="glass-wet glass-card p-5 group transition-all hover:-translate-y-1">
          <MaterialIcon name="list" size={24} className="mb-3 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors" />
          <h3 className="font-semibold text-sm mb-1">Tous les projets</h3>
          <p className="text-xs text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]">Aperçu sans filtre</p>
        </Link>
        <Link href="/developper/projects/clients" className="glass-wet glass-card p-5 group transition-all hover:-translate-y-1">
          <MaterialIcon name="account_balance_wallet" size={24} className="mb-3 text-[var(--text-secondary)] group-hover:text-[rgba(99,179,237,1)] transition-colors" />
          <h3 className="font-semibold text-sm mb-1">Projets Clients</h3>
          <p className="text-xs text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]">Prestations en cours ou terminées</p>
        </Link>
        <Link href="/developper/projects/perso" className="glass-wet glass-card p-5 group transition-all hover:-translate-y-1">
          <MaterialIcon name="check_box" size={24} className="mb-3 text-[var(--text-secondary)] group-hover:text-[rgba(175,82,222,0.9)] transition-colors" />
          <h3 className="font-semibold text-sm mb-1">Projets Perso</h3>
          <p className="text-xs text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]">Développements internes & Side-projects</p>
        </Link>
      </div>
    </div>
  )
}
