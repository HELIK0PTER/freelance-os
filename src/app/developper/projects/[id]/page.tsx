import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { SaasToggle } from './saas-toggle'
import { ProjectEditButton } from './project-edit-button'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

type Project = {
  id: string; name: string; status: string | null; type: string | null
  billing_type: string | null; budget: number | null; is_saas: boolean | null
  mvp_date: string | null; mep_date: string | null
  bucket: string | null; client_id: string | null
  clients: { id: string; name: string } | null
  tickets: { id: string; title: string; status: string | null; priority: string | null }[]
  tasks: { id: string; name: string; status: string | null; priority: string | null; deadline: string | null; estimated_hours: number | null; real_hours: number | null }[]
  finances: { id: string; type: string | null; amount: number; status: string | null; issued_at: string | null }[]
}

export default async function ProjectDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('projects')
    .select('*, clients:client_id(id, name), tickets(*), tasks(*), finances(*)')
    .eq('id', params.id)
    .single()

  if (error || !data) notFound()
  const project = data as unknown as Project

  const totalBudget = project.finances.reduce((s, f) => s + (f.amount ?? 0), 0)
  const paidBudget = project.finances.filter(f => f.status === 'Payé').reduce((s, f) => s + (f.amount ?? 0), 0)
  const hours = project.tasks.reduce((s, t) => s + (t.real_hours ?? t.estimated_hours ?? 0), 0)

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={project.name}
        backHref="/developper/projects/actifs"
        subtitle={project.clients ? project.clients.name : 'Projet personnel'}
        action={
          <div className="flex items-center gap-2">
            <ProjectEditButton project={{
              id: project.id,
              name: project.name,
              client_id: project.client_id,
              status: project.status,
              budget: project.budget,
              billing_type: project.billing_type,
              bucket: project.bucket,
              is_saas: project.is_saas,
              mvp_date: project.mvp_date,
              mep_date: project.mep_date,
            }} />
            <SaasToggle projectId={project.id} isSaas={project.is_saas ?? false} />
            <StatusBadge status={project.status} />
          </div>
        }
      />

      {/* Méta */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card p-4">
          <span className="label-muted">Budget</span>
          <div className="heading-display text-[22px] mt-1">{project.budget ? `${project.budget.toLocaleString('fr-FR')} €` : '—'}</div>
        </div>
        <div className="glass-card p-4">
          <span className="label-muted">Facturé</span>
          <div className="heading-display text-[22px] mt-1">{totalBudget.toLocaleString('fr-FR')} €</div>
        </div>
        <div className="glass-card p-4">
          <span className="label-muted">Encaissé</span>
          <div className="heading-display text-[22px] mt-1">{paidBudget.toLocaleString('fr-FR')} €</div>
        </div>
        <div className="glass-card p-4">
          <span className="label-muted">Heures</span>
          <div className="heading-display text-[22px] mt-1">{hours}h</div>
        </div>
      </div>

      {/* Dates */}
      {(project.mvp_date || project.mep_date) && (
        <div className="glass-card p-5 flex flex-wrap gap-6">
          {project.mvp_date && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="calendar_today" size={15} /> MVP : <span className="text-[var(--text-primary)]">{project.mvp_date}</span>
            </div>
          )}
          {project.mep_date && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="calendar_today" size={15} /> MEP : <span className="text-[var(--text-primary)]">{project.mep_date}</span>
            </div>
          )}
          {project.billing_type && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="payments" size={15} /> {project.billing_type}
            </div>
          )}
        </div>
      )}

      {/* Tickets */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="heading-section">Tickets ({project.tickets.length})</h2>
          <Link href="/developper/tickets" className="btn-glass text-xs">Voir tous les tickets</Link>
        </div>
        {project.tickets.length === 0 ? (
          <p className="text-[var(--text-tertiary)] text-sm">Aucun ticket</p>
        ) : (
          <div className="space-y-1">
            {project.tickets.map(ticket => (
              <div key={ticket.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--glass-bg-hover)] transition-colors">
                <span className="text-[var(--text-primary)] text-sm">{ticket.title}</span>
                <div className="flex items-center gap-2">
                  <StatusBadge status={ticket.priority} />
                  <StatusBadge status={ticket.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tâches */}
      <div className="glass-card p-5">
        <h2 className="heading-section mb-4">Tâches ({project.tasks.length})</h2>
        {project.tasks.length === 0 ? (
          <p className="text-[var(--text-tertiary)] text-sm">Aucune tâche</p>
        ) : (
          <div className="glass-card overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[rgba(0,0,0,0.05)]">
                  <th className="label-muted px-4 py-2">Nom</th>
                  <th className="label-muted px-4 py-2">Priorité</th>
                  <th className="label-muted px-4 py-2">Statut</th>
                  <th className="label-muted px-4 py-2">Deadline</th>
                  <th className="label-muted px-4 py-2 text-right">Heures</th>
                </tr>
              </thead>
              <tbody>
                {project.tasks.map(task => (
                  <tr key={task.id} className="border-b border-[rgba(0,0,0,0.03)] hover:bg-[var(--glass-bg-hover)] transition-colors">
                    <td className="px-4 py-2 text-[var(--text-primary)]">{task.name}</td>
                    <td className="px-4 py-2"><StatusBadge status={task.priority} /></td>
                    <td className="px-4 py-2"><StatusBadge status={task.status} /></td>
                    <td className="px-4 py-2 text-[var(--text-secondary)]">
                      {task.deadline ? (
                        <span className="flex items-center gap-1"><MaterialIcon name="schedule" size={12} /> {task.deadline}</span>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-2 text-right text-[var(--text-secondary)]">
                      {task.real_hours ?? task.estimated_hours ?? '—'}h
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Finances */}
      <div className="glass-card p-5">
        <h2 className="heading-section mb-4">Finances ({project.finances.length})</h2>
        {project.finances.length === 0 ? (
          <p className="text-[var(--text-tertiary)] text-sm">Aucune transaction</p>
        ) : (
          <div className="glass-card overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[rgba(0,0,0,0.05)]">
                  <th className="label-muted px-4 py-2">Type</th>
                  <th className="label-muted px-4 py-2 text-right">Montant</th>
                  <th className="label-muted px-4 py-2">Statut</th>
                  <th className="label-muted px-4 py-2">Émis le</th>
                </tr>
              </thead>
              <tbody>
                {project.finances.map(f => (
                  <tr key={f.id} className="border-b border-[rgba(0,0,0,0.03)]">
                    <td className="px-4 py-2 text-[var(--text-primary)]">{f.type ?? '—'}</td>
                    <td className="px-4 py-2 text-right font-medium">{f.amount?.toLocaleString('fr-FR')} €</td>
                    <td className="px-4 py-2"><StatusBadge status={f.status} /></td>
                    <td className="px-4 py-2 text-[var(--text-secondary)]">{f.issued_at ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
