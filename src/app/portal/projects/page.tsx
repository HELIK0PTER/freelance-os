import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'

type Project = {
  id: string
  name: string
  status: string | null
  type: string | null
  budget: number | null
  mvp_date: string | null
  mep_date: string | null
  created_at: string
}

function formatDate(dateString: string | null): string | null {
  if (!dateString) return null
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatBudget(budget: number | null): string | null {
  if (budget === null) return null
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(budget)
}

export default async function PortalProjectsPage() {
  const supabase = createClient()
  const { data } = await supabase
    .from('projects')
    .select('id, name, status, type, budget, mvp_date, mep_date, created_at')
    .order('created_at', { ascending: false })

  const projects = (data ?? []) as Project[]

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Mes projets"
        subtitle={`${projects.length} projet${projects.length !== 1 ? 's' : ''}`}
      />

      {projects.length === 0 ? (
        <EmptyState message="Aucun projet pour le moment." />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {projects.map((project) => (
            <div key={project.id} className="glass-card glass-wet p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <h3 className="text-[var(--text-primary)] font-medium text-[15px]">
                  {project.name}
                </h3>
                <StatusBadge status={project.status} />
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {project.budget !== null && (
                  <div>
                    <span className="label-muted block mb-0.5">Budget</span>
                    <span className="text-[var(--text-primary)] text-[14px] font-medium">
                      {formatBudget(project.budget)}
                    </span>
                  </div>
                )}

                {project.mvp_date && (
                  <div>
                    <span className="label-muted block mb-0.5">MVP</span>
                    <span className="text-[var(--text-secondary)] text-[13px]">
                      {formatDate(project.mvp_date)}
                    </span>
                  </div>
                )}

                {project.mep_date && (
                  <div>
                    <span className="label-muted block mb-0.5">Mise en prod</span>
                    <span className="text-[var(--text-secondary)] text-[13px]">
                      {formatDate(project.mep_date)}
                    </span>
                  </div>
                )}

                {project.type && (
                  <div>
                    <span className="label-muted block mb-0.5">Type</span>
                    <span className="text-[var(--text-secondary)] text-[13px]">
                      {project.type}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
