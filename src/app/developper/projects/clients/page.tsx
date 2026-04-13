import { createClient } from '@/lib/supabase/server'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import Link from 'next/link'
import { ProjectFormPanel } from '../_components/project-form-panel'

export default async function ProjectsClientsPage() {
  const supabase = createClient()
  const { data: projects } = await supabase
    .from('projects')
    .select(`*, clients:client_id(id, name, type)`)
    .not('client_id', 'is', null)
    .order('created_at', { ascending: false })

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-500">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="heading-display text-3xl mb-1 flex items-center gap-3">
            <MaterialIcon name="account_balance_wallet" size={28} className="text-[rgba(99,179,237,1)]" /> Projets Clients
          </h1>
          <p className="text-[var(--text-secondary)]">
            Vos prestations facturables et missions freelances.
          </p>
        </div>
        <ProjectFormPanel />
      </header>

      <div className="glass-strong rounded-xl border border-[var(--glass-border)] overflow-hidden flex-1 flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-[rgba(0,0,0,0.04)]">
                <th className="label-muted px-5 py-3">Nom</th>
                <th className="label-muted px-5 py-3">Client</th>
                <th className="label-muted px-5 py-3">Statut</th>
                <th className="label-muted px-5 py-3 text-right">Budget</th>
              </tr>
            </thead>
            <tbody>
              {!projects || projects.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-[var(--text-tertiary)]">
                    Aucun projet client pour le moment.
                  </td>
                </tr>
              ) : (
                projects.map((project: { id: string; name: string; status: string | null; budget: number | null; clients?: { name: string } | null }) => (
                  <tr
                    key={project.id}
                    className="border-b border-[rgba(0,0,0,0.04)] hover:bg-[var(--glass-bg-hover)] transition-colors cursor-pointer"
                  >
                    <td className="px-5 py-4 font-medium text-[var(--text-primary)]">
                      <Link href={`/developper/projects/${project.id}`} className="hover:text-[rgba(99,179,237,1)] transition-colors">
                        {project.name}
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-[var(--text-secondary)]">
                      {project.clients?.name}
                    </td>
                    <td className="px-5 py-4">
                      <span className="px-2 py-1 rounded-full text-xs bg-[var(--glass-bg)] border border-[var(--glass-border-strong)] text-[var(--text-secondary)]">
                        {project.status || 'Pourparlers'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right text-[var(--text-secondary)] font-medium">
                      {project.budget ? `${project.budget} €` : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
