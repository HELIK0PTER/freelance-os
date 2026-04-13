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

const STATUSES = [
  'Nouveau lead',
  'Contacté',
  'En discussion',
  'Proposition envoyée',
  'Gagné',
  'Perdu',
  'Sans suite',
]

const SOURCES = ['LinkedIn', 'Malt', 'Cooptation', 'Site web', 'Réseau perso', 'Autre']

export function ProspectFormPanel() {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    const result = await createProspectAction(formData)
    if ('error' in result && result.error) {
      setError('Erreur lors de la création du prospect.')
    } else {
      setOpen(false)
      router.refresh()
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-glass btn-primary">
        <MaterialIcon name="add" size={16} /> Nouveau prospect
      </button>

      <SidePanel
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Nouveau prospect"
        error={error}
        formId="prospect-form"
        minWidth="420px"
      >
        <form id="prospect-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-muted block mb-1.5">Nom *</label>
            <input name="name" required className="glass-input" placeholder="Nom du contact" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-muted block mb-1.5">Email</label>
              <input name="email" type="email" className="glass-input" placeholder="email@exemple.com" />
            </div>
            <div>
              <label className="label-muted block mb-1.5">Entreprise</label>
              <input name="company" className="glass-input" placeholder="Nom de l'entreprise" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-muted block mb-1.5">Source</label>
              <Select name="source" defaultValue="LinkedIn">
                <SelectTrigger className="glass-input h-10 w-full text-left">
                  <SelectValue placeholder="Source..." />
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
                  <SelectValue placeholder="Statut..." />
                </SelectTrigger>
                <SelectContent className="glass-strong">
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-muted block mb-1.5">Budget estimé</label>
              <input name="estimated_budget" className="glass-input" placeholder="5k – 10k €" />
            </div>
            <div>
              <label className="label-muted block mb-1.5">Relance prévue</label>
              <input name="follow_up_date" type="date" className="glass-input" />
            </div>
          </div>

          <div>
            <label className="label-muted block mb-1.5">Notes</label>
            <textarea name="notes" className="glass-input min-h-[100px]" placeholder="Contexte, besoins, remarques..." />
          </div>
        </form>
      </SidePanel>
    </>
  )
}
