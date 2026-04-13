'use client'

import { DndKanbanBoard, type DndColumnDef } from '@/components/ui/DndKanbanBoard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { updateTicketStatusAction, updateTicketsOrderAction } from '@/lib/actions/tickets'

type Ticket = {
  id: string; title: string; status: string; priority: string | null
  scope: string | null; created_at: string
  clients: { name: string } | null
  projects: { name: string } | null
  contacts: { name: string } | null
}

const COLUMNS: DndColumnDef[] = [
  { id: 'Nouveau', title: 'Nouveau' },
  { id: 'En cours', title: 'En cours' },
  { id: 'À tester', title: 'À tester' },
  { id: 'Terminé', title: 'Terminé' },
  { id: 'Annulé', title: 'Annulé' },
]

export function TicketsKanban({ tickets }: { tickets: Ticket[] }) {
  return (
    <DndKanbanBoard<Ticket>
      columns={COLUMNS}
      items={tickets}
      layout="scroll"
      sortOptions={{ label: 'Priorité', key: 'priority', order: ['Urgente', 'Haute', 'Moyenne', 'Basse'] }}
      onStatusChange={async (id, newStatus) => {
        await updateTicketStatusAction(id, newStatus)
      }}
      onReorder={async (orderedIds) => {
        await updateTicketsOrderAction(orderedIds)
      }}
      renderCard={(ticket) => (
        <div className="glass-card glass-wet p-3">
          <div className="flex items-start justify-between gap-2 mb-2">
            <span className="text-[var(--text-primary)] text-[13px] font-medium leading-snug">
              {ticket.title}
            </span>
            <StatusBadge status={ticket.priority} />
          </div>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {ticket.clients && (
              <span className="text-[11px] text-[var(--text-tertiary)]">{ticket.clients.name}</span>
            )}
            {ticket.projects && (
              <span className="text-[11px] text-[var(--text-tertiary)]">· {ticket.projects.name}</span>
            )}
          </div>
          {ticket.scope && (
            <span className="badge-glass bg-[var(--accent-blue)] border border-[rgba(0,122,255,0.15)] text-[rgba(0,122,255,0.8)] text-[10px] mt-2">
              {ticket.scope}
            </span>
          )}
        </div>
      )}
    />
  )
}
