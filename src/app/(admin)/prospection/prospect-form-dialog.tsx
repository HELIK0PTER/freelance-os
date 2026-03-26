'use client'

import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { createProspectAction } from '@/lib/actions/prospects'
import { useRouter } from 'next/navigation'

const STATUSES = [
  'Nouveau lead',
  'Contacté',
  'En discussion',
  'Proposition envoyée',
  'Gagné',
  'Perdu',
  'Sans suite',
]

export function ProspectFormDialog() {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    await createProspectAction(formData)
    setOpen(false)
    router.refresh()
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-glass btn-primary">
        <Plus size={16} /> Nouveau prospect
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="glass-strong rounded-2xl p-6 w-full max-w-lg relative z-10 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="heading-section">Nouveau prospect</h2>
              <button onClick={() => setOpen(false)} className="btn-glass p-2 rounded-lg"><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label-muted block mb-1.5">Nom *</label>
                <input name="name" required className="glass-input" placeholder="Nom du prospect" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-muted block mb-1.5">Email</label>
                  <input name="email" type="email" className="glass-input" placeholder="email@exemple.com" />
                </div>
                <div>
                  <label className="label-muted block mb-1.5">Entreprise</label>
                  <input name="company" className="glass-input" placeholder="Nom de l&apos;entreprise" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-muted block mb-1.5">Source</label>
                  <input name="source" className="glass-input" placeholder="LinkedIn, Malt..." />
                </div>
                <div>
                  <label className="label-muted block mb-1.5">Budget estimé</label>
                  <input name="estimated_budget" className="glass-input" placeholder="5k - 10k €" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-muted block mb-1.5">Statut</label>
                  <select name="status" className="glass-input" defaultValue="Nouveau lead">
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-muted block mb-1.5">Date de suivi</label>
                  <input name="follow_up_date" type="date" className="glass-input" />
                </div>
              </div>
              <div>
                <label className="label-muted block mb-1.5">Notes</label>
                <textarea name="notes" className="glass-input min-h-[80px]" placeholder="Notes sur le prospect..." />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setOpen(false)} className="btn-glass">Annuler</button>
                <button type="submit" className="btn-glass btn-primary">Créer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
