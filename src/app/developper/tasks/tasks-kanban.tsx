'use client'

import { DndKanbanBoard, type DndColumnDef } from '@/components/ui/DndKanbanBoard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { updateTaskStatusAction, updateTasksOrderAction } from '@/lib/actions/tasks'

type Task = {
  id: string; name: string; status: string; priority: string | null
  deadline: string | null; estimated_hours: number | null; real_hours: number | null
  projects: { id: string; name: string } | null
}

const COLUMNS: DndColumnDef[] = [
  { id: 'Backlog', title: 'Backlog' },
  { id: 'En cours', title: 'En cours' },
  { id: 'À tester', title: 'À tester' },
  { id: 'Terminé', title: 'Terminé' },
]

export function TasksKanban({ tasks }: { tasks: Task[] }) {
  return (
    <DndKanbanBoard<Task>
      columns={COLUMNS}
      items={tasks}
      layout="scroll"
      sortOptions={{ label: 'Priorité', key: 'priority', order: ['Urgente', 'Haute', 'Moyenne', 'Basse'] }}
      onStatusChange={async (id, newStatus) => {
        await updateTaskStatusAction(id, newStatus)
      }}
      onReorder={async (orderedIds) => {
        await updateTasksOrderAction(orderedIds)
      }}
      renderCard={(task) => (
        <div className="glass-card glass-wet p-3">
          <div className="flex items-start justify-between gap-2 mb-2">
            <span className="text-[var(--text-primary)] text-[13px] font-medium leading-snug">
              {task.name}
            </span>
            <StatusBadge status={task.priority} />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[var(--text-tertiary)]">
              {task.projects?.name ?? 'Sans projet'}
            </span>
            {task.deadline && (
              <span className="flex items-center gap-1 text-[11px] text-[var(--text-tertiary)]">
                <MaterialIcon name="schedule" size={10} /> {task.deadline}
              </span>
            )}
          </div>
          {(task.estimated_hours || task.real_hours) && (
            <div className="mt-2 text-[11px] text-[var(--text-tertiary)]">
              {task.real_hours ? `${task.real_hours}h réel` : `${task.estimated_hours}h estimé`}
            </div>
          )}
        </div>
      )}
    />
  )
}
