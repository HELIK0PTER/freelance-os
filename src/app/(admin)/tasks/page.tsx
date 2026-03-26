import { createClient } from '@/lib/supabase/server'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { TaskFormDialog } from './task-form-dialog'
import { Clock } from 'lucide-react'

type Task = {
  id: string; name: string; status: string | null; priority: string | null
  deadline: string | null; estimated_hours: number | null; real_hours: number | null
  projects: { id: string; name: string } | null
}

export default async function TasksPage() {
  const supabase = createClient()
  const { data: tasks } = await supabase
    .from('tasks')
    .select('*, projects:project_id(id, name)')
    .order('created_at', { ascending: false })

  const list = (tasks ?? []) as unknown as Task[]

  const byStatus: Record<string, Task[]> = {
    'Backlog': [], 'En cours': [], 'À tester': [], 'Terminé': []
  }
  list.forEach(t => {
    const key = t.status ?? 'Backlog'
    if (byStatus[key]) byStatus[key].push(t)
    else byStatus['Backlog'].push(t)
  })

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Tâches"
        subtitle={`${list.length} tâche${list.length > 1 ? 's' : ''}`}
        action={<TaskFormDialog />}
      />

      {list.length === 0 ? (
        <EmptyState message="Aucune tâche pour le moment." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(byStatus).map(([status, tasks]) => (
            <div key={status} className="glass-strong rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="heading-section text-[14px]">{status}</h3>
                <span className="badge-glass bg-[var(--glass-bg)] border border-[var(--glass-border)] text-[var(--text-tertiary)]">
                  {tasks.length}
                </span>
              </div>
              <div className="space-y-2">
                {tasks.map(task => (
                  <div key={task.id} className="glass-card glass-wet p-3">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="text-[var(--text-primary)] text-[13px] font-medium leading-snug">{task.name}</span>
                      <StatusBadge status={task.priority} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-[var(--text-tertiary)]">
                        {task.projects?.name ?? 'Sans projet'}
                      </span>
                      {task.deadline && (
                        <span className="flex items-center gap-1 text-[11px] text-[var(--text-tertiary)]">
                          <Clock size={10} /> {task.deadline}
                        </span>
                      )}
                    </div>
                    {(task.estimated_hours || task.real_hours) && (
                      <div className="mt-2 text-[11px] text-[var(--text-tertiary)]">
                        {task.real_hours ? `${task.real_hours}h réel` : `${task.estimated_hours}h estimé`}
                      </div>
                    )}
                  </div>
                ))}
                {tasks.length === 0 && (
                  <p className="text-[var(--text-tertiary)] text-xs text-center py-4">Vide</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
