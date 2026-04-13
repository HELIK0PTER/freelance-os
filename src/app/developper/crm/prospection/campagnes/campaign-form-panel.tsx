'use client'

import { useState } from 'react'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { createCampaignAction } from '@/lib/actions/campaigns'
import { useRouter } from 'next/navigation'
import { SidePanel } from '@/components/ui/side-panel'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function CampaignFormPanel() {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    const result = await createCampaignAction(formData)
    if ('error' in result && result.error) {
      setError('Erreur lors de la création de la campagne.')
    } else {
      setOpen(false)
      router.refresh()
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-glass btn-primary">
        <MaterialIcon name="add" size={16} /> Nouvelle campagne
      </button>

      <SidePanel
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Nouvelle campagne"
        error={error}
        formId="campaign-form"
        minWidth="420px"
      >
        <form id="campaign-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-muted block mb-1.5">Nom de la campagne *</label>
            <input name="name" required className="glass-input" placeholder="Ex: Vague 3 — Agences web IDF" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-muted block mb-1.5">Type</label>
              <Select name="type" defaultValue="cold-email">
                <SelectTrigger className="glass-input h-10 w-full text-left">
                  <SelectValue placeholder="Type..." />
                </SelectTrigger>
                <SelectContent className="glass-strong">
                  <SelectItem value="cold-email">Cold Email</SelectItem>
                  <SelectItem value="cold-call">Cold Call</SelectItem>
                  <SelectItem value="other">Autre</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="label-muted block mb-1.5">Statut</label>
              <Select name="status" defaultValue="Planifiée">
                <SelectTrigger className="glass-input h-10 w-full text-left">
                  <SelectValue placeholder="Statut..." />
                </SelectTrigger>
                <SelectContent className="glass-strong">
                  <SelectItem value="Planifiée">Planifiée</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Terminée">Terminée</SelectItem>
                  <SelectItem value="En pause">En pause</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-muted block mb-1.5">Numéro de vague</label>
              <input name="wave_number" type="number" min="1" className="glass-input" placeholder="1" />
            </div>
            <div>
              <label className="label-muted block mb-1.5">Cible (nb contacts)</label>
              <input name="target_count" type="number" min="1" className="glass-input" placeholder="50" />
            </div>
          </div>
        </form>
      </SidePanel>
    </>
  )
}
