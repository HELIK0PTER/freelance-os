import { fetchProjectsByBucket } from '@/lib/actions/projects'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { ProjectFormPanel } from '../_components/project-form-panel'
import Link from 'next/link'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

export default async function IdeasBucketPage() {
  const projects = await fetchProjectsByBucket('ideas')

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title="Idées & R&D"
        subtitle={`${projects.length} projet${projects.length > 1 ? 's' : ''} en gestation`}
        action={<ProjectFormPanel defaultBucket="ideas" />}
      />

      <div className="glass rounded-xl px-4 py-3 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
        <MaterialIcon name="lightbulb" size={14} className="text-amber-400" />
        Ce bucket regroupe vos projets personnels, vos idées SaaS et vos travaux de R&D non encore livrés à un client.
      </div>

      {projects.length === 0 ? (
        <EmptyState message="Aucune idée de projet pour l'instant. Ajoutez-en une !" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => {
            const ticketCount = project.tickets?.length ?? 0
            const taskCount = project.tasks?.length ?? 0
            return (
              <Link
                key={project.id}
                href={`/developper/projects/${project.id}`}
                className="glass-card glass-wet p-5 flex flex-col gap-3 hover:-translate-y-0.5 transition-transform"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-sm text-[var(--text-primary)] leading-snug">
                    {project.name}
                  </span>
                  <StatusBadge status={project.status} />
                </div>

                {project.is_saas && (
                  <span className="badge-glass bg-[var(--accent-blue)] border border-[rgba(0,122,255,0.15)] text-[rgba(0,122,255,0.8)] text-[10px] self-start">
                    SaaS
                  </span>
                )}

                <div className="flex items-center gap-4 text-[11px] text-[var(--text-tertiary)] mt-auto">
                  <span className="flex items-center gap-1">
                    <MaterialIcon name="confirmation_number" size={10} /> {ticketCount} ticket{ticketCount > 1 ? 's' : ''}
                  </span>
                  <span className="flex items-center gap-1">
                    <MaterialIcon name="check_box" size={10} /> {taskCount} tâche{taskCount > 1 ? 's' : ''}
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
