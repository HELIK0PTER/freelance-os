'use client'

import { DndKanbanBoard, type DndColumnDef } from '@/components/ui/DndKanbanBoard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { ConversionPanel } from './conversion-panel'
import { updateProspectStatusAction } from '@/lib/actions/prospects'
import Link from 'next/link'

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
  converted_to_client_id: string | null
  created_at: string
}

type Entreprise = { id: string; name: string; type: string | null }

const COLUMNS: DndColumnDef[] = [
  { id: 'Nouveau lead', title: 'Nouveau lead', accent: 'rgba(255,255,255,0.30)' },
  { id: 'Contacté', title: 'Contacté', accent: 'rgba(99,179,237,0.12)' },
  { id: 'En discussion', title: 'En discussion', accent: 'rgba(99,179,237,0.18)' },
  { id: 'Proposition envoyée', title: 'Proposition envoyée', accent: 'rgba(251,191,36,0.15)' },
  { id: 'Gagné', title: 'Gagné', accent: 'rgba(52,211,153,0.15)' },
  { id: 'Perdu', title: 'Perdu', accent: 'rgba(168,56,54,0.08)' },
  { id: 'Sans suite', title: 'Sans suite', accent: 'rgba(255,255,255,0.10)' },
]

function formatDate(date: string | null): string {
  if (!date) return ''
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short' }).format(new Date(date))
}

export function ProspectionKanban({
  prospects,
  entreprises,
}: {
  prospects: Prospect[]
  entreprises: Entreprise[]
}) {
  return (
    <DndKanbanBoard<Prospect>
      columns={COLUMNS}
      items={prospects}
      layout="scroll"
      onStatusChange={async (id, newStatus) => {
        await updateProspectStatusAction(id, newStatus)
      }}
      renderCard={(prospect) => (
        <Link
          href={`/developper/crm/prospection/${prospect.id}`}
          className="glass-card glass-wet p-3 block"
        >
          <div className="flex items-start justify-between gap-2 mb-1">
            <span className="text-[var(--text-primary)] text-[13px] font-medium leading-snug">
              {prospect.name}
            </span>
            <StatusBadge status={prospect.status} />
          </div>

          {prospect.company && (
            <p className="text-[11px] text-[var(--text-secondary)] mb-1">{prospect.company}</p>
          )}

          <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1.5">
            {prospect.estimated_budget && (
              <span className="text-[11px] text-[var(--text-tertiary)]">
                {prospect.estimated_budget}
              </span>
            )}
            {prospect.follow_up_date && (
              <span className="text-[11px] text-[var(--text-tertiary)]">
                Suivi: {formatDate(prospect.follow_up_date)}
              </span>
            )}
          </div>

          {prospect.source && (
            <span className="badge-glass bg-[var(--accent-purple)] border border-[rgba(175,82,222,0.15)] text-[rgba(175,82,222,0.8)] text-[10px] mt-2 inline-block">
              {prospect.source}
            </span>
          )}
        </Link>
      )}
      renderColumnExtra={(columnId, columnItems) => {
        if (columnId !== 'Gagné') return null
        return (
          <>
            {columnItems
              .filter((p) => !p.converted_to_client_id)
              .map((prospect) => (
                <div key={`conv-${prospect.id}`} className="mt-2">
                  <ConversionPanel
                    prospect={{
                      id: prospect.id,
                      name: prospect.name,
                      email: prospect.email,
                      company: prospect.company,
                      estimated_budget: prospect.estimated_budget,
                      notes: prospect.notes,
                    }}
                    entreprises={entreprises}
                  />
                </div>
              ))}
          </>
        )
      }}
    />
  )
}
