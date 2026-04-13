import { fetchProjectsByBucket } from '@/lib/actions/projects'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { ProjectFormPanel } from '../_components/project-form-panel'
import Link from 'next/link'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

export default async function ActiveBucketPage() {
  const projects = await fetchProjectsByBucket('active')

  const totalBudget = projects.reduce((sum, p) => sum + (p.budget ?? 0), 0)
  const saasCount   = projects.filter((p) => p.is_saas).length

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title="Projets Actifs"
        subtitle={`${projects.length} projet${projects.length > 1 ? 's' : ''} en production`}
        action={<ProjectFormPanel defaultBucket="active" />}
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-4">
          <span className="label-muted block mb-1">Projets</span>
          <span className="heading-display text-2xl">{projects.length}</span>
        </div>
        <div className="glass-card p-4">
          <span className="label-muted block mb-1">Budget total</span>
          <span className="heading-display text-2xl">{totalBudget.toLocaleString('fr-FR')} €</span>
        </div>
        <div className="glass-card p-4">
          <span className="label-muted block mb-1">Projets SaaS</span>
          <span className="heading-display text-2xl">{saasCount}</span>
        </div>
      </div>

      {projects.length === 0 ? (
        <EmptyState message="Aucun projet actif. Créez-en un ou déplacez un projet dans ce bucket." />
      ) : (
        <div className="space-y-3">
          {projects.map((project) => {
            const ticketCount = project.tickets?.length ?? 0
            const taskCount = project.tasks?.length ?? 0
            return (
              <Link
                key={project.id}
                href={`/developper/projects/${project.id}`}
                className="glass-card glass-wet p-5 flex items-center gap-5 hover:-translate-y-0.5 transition-transform"
              >
                {/* Icon */}
                <div className="glass rounded-xl p-3 flex-shrink-0">
                  <MaterialIcon name="business" size={16} className="text-[var(--text-secondary)]" />
                </div>

                {/* Infos */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm text-[var(--text-primary)] truncate">
                      {project.name}
                    </span>
                    {project.is_saas && (
                      <span className="badge-glass bg-[var(--accent-blue)] border border-[rgba(0,122,255,0.15)] text-[rgba(0,122,255,0.8)] text-[10px] flex-shrink-0">
                        SaaS
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-[11px] text-[var(--text-secondary)]">
                    {project.clients?.name && (
                      <span>{project.clients.name}</span>
                    )}
                    <span className="flex items-center gap-1">
                      <MaterialIcon name="confirmation_number" size={10} /> {ticketCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <MaterialIcon name="check_box" size={10} /> {taskCount}
                    </span>
                    {project.budget && (
                      <span className="flex items-center gap-1">
                        <MaterialIcon name="payments" size={10} /> {project.budget.toLocaleString('fr-FR')}
                      </span>
                    )}
                  </div>
                </div>

                {/* Status */}
                <StatusBadge status={project.status} />
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
