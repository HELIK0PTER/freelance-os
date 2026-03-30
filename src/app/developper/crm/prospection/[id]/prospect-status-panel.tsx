'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { updateProspectStatusAction } from '@/lib/actions/prospects'
import { ConversionPanel } from '../conversion-panel'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const STATUSES = [
  'Nouveau lead',
  'Contacté',
  'En discussion',
  'Proposition envoyée',
  'Gagné',
  'Perdu',
  'Sans suite',
]

interface ProspectStatusPanelProps {
  prospectId: string
  currentStatus: string
  isConverted: boolean
  prospect: {
    id: string
    name: string
    email: string | null
    company: string | null
    estimated_budget: string | null
    notes: string | null
  }
  entreprises: { id: string; name: string; type: string | null }[]
}

export function ProspectStatusPanel({
  prospectId,
  currentStatus,
  isConverted,
  prospect,
  entreprises,
}: ProspectStatusPanelProps) {
  const [status, setStatus] = useState(currentStatus)
  const [updating, setUpdating] = useState(false)
  const router = useRouter()

  async function handleStatusChange(newStatus: string) {
    setUpdating(true)
    setStatus(newStatus)
    await updateProspectStatusAction(prospectId, newStatus)
    setUpdating(false)
    router.refresh()
  }

  return (
    <div className="glass-card p-5 flex items-center justify-between gap-4 flex-wrap">
      <div>
        <span className="label-muted block mb-1">Statut du prospect</span>
        <p className="text-xs text-[var(--text-tertiary)]">
          {isConverted
            ? 'Ce prospect a été converti en client'
            : 'Passez à "Gagné" puis cliquez sur "Convertir" pour créer la fiche client'}
        </p>
      </div>
      <div className="flex items-center gap-3 flex-wrap">
        <Select value={status} onValueChange={handleStatusChange} disabled={updating}>
          <SelectTrigger className="glass-input h-9 w-[200px] text-left text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="glass-strong">
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {status === 'Gagné' && !isConverted && (
          <ConversionPanel prospect={prospect} entreprises={entreprises} />
        )}
        {isConverted && (
          <span className="badge-glass text-[10px] text-[rgba(52,211,153,0.8)] border border-[rgba(52,211,153,0.2)]">
            Converti
          </span>
        )}
      </div>
    </div>
  )
}
