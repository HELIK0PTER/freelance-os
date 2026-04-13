'use client'

import { useState } from 'react'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { createProspectAction } from '@/lib/actions/prospects'
import { useRouter } from 'next/navigation'
import { SidePanel } from '@/components/ui/side-panel'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TYPE_TO_SOURCE, STATUSES, SOURCES } from './constants'

interface CampaignProspectPanelProps {
  campaignId: string
  campaignType: string | null
}

export function CampaignProspectPanel({ campaignId, campaignType }: CampaignProspectPanelProps) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const defaultSource = TYPE_TO_SOURCE[campaignType ?? ''] ?? 'Autre'

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    const result = await createProspectAction(formData)
    if ('error' in result && result.error) {
      setError(typeof result.error === 'string' ? result.error : 'Erreur lors de la création')
    } else {
      setOpen(false)
      router.refresh()
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-glass btn-primary">
        <MaterialIcon name="add" size={16} /> Ajouter un prospect
      </button>

      <SidePanel
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Ajouter un prospect"
        error={error}
        formId="campaign-prospect-form"
        submitLabel="Ajouter"
        minWidth="420px"
      >
        <form id="campaign-prospect-form" onSubmit={handleSubmit} className="space-y-4">
          <input type="hidden" name="campaign_id" value={campaignId} />

          <div>
            <label className="label-muted block mb-1.5">Nom *</label>
            <input name="name" required className="glass-input" placeholder="Nom du prospect" />
          </div>
          <div>
            <label className="label-muted block mb-1.5">Email</label>
            <input name="email" type="email" className="glass-input" placeholder="email@example.com" />
          </div>
          <div>
            <label className="label-muted block mb-1.5">Entreprise</label>
            <input name="company" className="glass-input" placeholder="Nom de l'entreprise" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-muted block mb-1.5">Source</label>
              <Select name="source" defaultValue={defaultSource}>
                <SelectTrigger className="glass-input h-10 w-full text-left">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="glass-strong">
                  {SOURCES.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="label-muted block mb-1.5">Statut</label>
              <Select name="status" defaultValue="Nouveau lead">
                <SelectTrigger className="glass-input h-10 w-full text-left">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="glass-strong">
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="label-muted block mb-1.5">Budget estimé</label>
            <input name="estimated_budget" className="glass-input" placeholder="5 000 – 10 000 €" />
          </div>
          <div>
            <label className="label-muted block mb-1.5">Date de relance</label>
            <input name="follow_up_date" type="date" className="glass-input" />
          </div>
          <div>
            <label className="label-muted block mb-1.5">Notes</label>
            <textarea name="notes" className="glass-input min-h-[80px]" placeholder="Notes..." />
          </div>
        </form>
      </SidePanel>
    </>
  )
}
