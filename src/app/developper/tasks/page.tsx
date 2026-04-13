import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { TaskFormPanel } from './task-form-panel'
import { TasksKanban } from './tasks-kanban'

export default async function TasksPage() {
  const supabase = createClient()
  const { data: tasks, error } = await supabase
    .from('tasks')
    .select('*, projects:project_id(id, name)')
    .order('position', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) console.error('❌ Tasks query error:', error)

  const list = (tasks ?? []).map((t) => ({
    ...t,
    status: t.status ?? 'Backlog',
  })) as { id: string; name: string; status: string; priority: string | null; deadline: string | null; estimated_hours: number | null; real_hours: number | null; projects: { id: string; name: string } | null }[]

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Tâches"
        subtitle={`${list.length} tâche${list.length > 1 ? 's' : ''}`}
        action={<TaskFormPanel />}
      />

      {list.length === 0 ? (
        <EmptyState message="Aucune tâche pour le moment." />
      ) : (
        <TasksKanban tasks={list} />
      )}
    </div>
  )
}
