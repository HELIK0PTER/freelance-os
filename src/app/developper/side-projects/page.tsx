import { createClient } from '@/lib/supabase/server'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import Link from 'next/link'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'

interface SideProject {
  id: string
  name: string
  type: string | null
  niche: string | null
  context: string | null
  idea: string | null
  stack: string[] | null
  business_model: string | null
  priority: string | null
  links: Record<string, unknown> | null
  created_at: string
}

export default async function SideProjectsPage() {
  const supabase = createClient()
  const { data } = await supabase
    .from('side_projects')
    .select('*')
    .order('created_at', { ascending: false })

  const projects: SideProject[] = data ?? []

  return (
    <div className="flex flex-col h-full animate-fade-in">
      <div className="mb-8">
        <PageHeader
          title="Side Projects"
          subtitle="Vos projets personnels et idées en cours."
          action={
            <Link href="/developper/side-projects/new" className="btn-glass btn-primary inline-flex items-center gap-2">
              <MaterialIcon name="add" size={16} />
              Nouveau projet
            </Link>
          }
        />
      </div>

      {projects.length === 0 ? (
        <EmptyState message="Aucun side project pour le moment." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {projects.map((project) => (
            <div
              key={project.id}
              className="glass-card glass-wet p-5 flex flex-col gap-3 transition-all hover:-translate-y-1"
            >
              {/* Header: name + type badge */}
              <div className="flex items-start justify-between gap-2">
                <h3 className="heading-section text-base leading-snug">
                  {project.name}
                </h3>
                {project.type && (
                  <span className="badge-glass border border-[var(--glass-border)] text-xs shrink-0">
                    {project.type}
                  </span>
                )}
              </div>

              {/* Niche */}
              {project.niche && (
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {project.niche}
                </p>
              )}

              {/* Priority */}
              {project.priority && (
                <div>
                  <StatusBadge status={project.priority} />
                </div>
              )}

              {/* Stack badges */}
              {project.stack && project.stack.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="text-[11px] px-2 py-0.5 rounded-full bg-[rgba(99,179,237,0.1)] text-[var(--text-secondary)] border border-[rgba(99,179,237,0.15)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              {/* Business model */}
              {project.business_model && (
                <p className="text-xs text-[var(--text-tertiary)] mt-auto pt-2 border-t border-[rgba(0,0,0,0.05)]">
                  Mod&egrave;le : {project.business_model}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
