'use client'

import { DndKanbanBoard, type DndColumnDef } from '@/components/ui/DndKanbanBoard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { updateProspectStatusAction } from '@/lib/actions/prospects'

type Prospect = {
  id: string
  name: string
  email: string | null
  company: string | null
  source: string | null
  status: string
  estimated_budget: string | null
  notes: string | null
  follow_up_date: string | null
  created_at: string
}

const COLUMNS: DndColumnDef[] = [
  { id: 'Nouveau lead', title: 'Nouveau lead' },
  { id: 'Contacté', title: 'Contacté' },
  { id: 'En discussion', title: 'En discussion' },
  { id: 'Proposition envoyée', title: 'Proposition envoyée' },
  { id: 'Gagné', title: 'Gagné' },
  { id: 'Perdu', title: 'Perdu' },
  { id: 'Sans suite', title: 'Sans suite' },
]

function formatDate(date: string | null): string {
  if (!date) return ''
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short' }).format(new Date(date))
}

export function ProspectionLegacyKanban({ prospects }: { prospects: Prospect[] }) {
  return (
    <DndKanbanBoard<Prospect>
      columns={COLUMNS}
      items={prospects}
      layout="scroll"
      onStatusChange={async (id, newStatus) => {
        await updateProspectStatusAction(id, newStatus)
      }}
      renderCard={(prospect) => (
        <div className="glass-card glass-wet p-3">
          <div className="flex items-start justify-between gap-2 mb-1">
            <span className="text-[var(--text-primary)] text-[13px] font-medium leading-snug">
              {prospect.name}
            </span>
            <StatusBadge status={prospect.status} />
          </div>
          {prospect.company && (
            <p className="text-[11px] text-[var(--text-secondary)] mb-1">{prospect.company}</p>
          )}
          <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-2">
            {prospect.estimated_budget && (
              <span className="text-[11px] text-[var(--text-tertiary)]">
                Budget: {prospect.estimated_budget}
              </span>
            )}
            {prospect.follow_up_date && (
              <span className="text-[11px] text-[var(--text-tertiary)]">
                Suivi: {formatDate(prospect.follow_up_date)}
              </span>
            )}
          </div>
          {prospect.source && (
            <span className="badge-glass bg-[var(--accent-purple)] border border-[rgba(175,82,222,0.15)] text-[rgba(175,82,222,0.8)] text-[10px] mt-2">
              {prospect.source}
            </span>
          )}
        </div>
      )}
    />
  )
}
