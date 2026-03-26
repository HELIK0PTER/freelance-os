'use client'

import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { createFinanceAction } from '@/lib/actions/finances'
import { useRouter } from 'next/navigation'

const TYPES = ['Devis', 'Acompte', 'Facture', 'Avoir']
const STATUSES = ['En attente', 'Envoyé', 'Payé', 'En retard']

export function FinanceFormDialog() {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    await createFinanceAction(formData)
    setOpen(false)
    router.refresh()
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-glass btn-primary">
        <Plus size={16} /> Nouvelle entrée
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="glass-strong rounded-2xl p-6 w-full max-w-lg relative z-10 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="heading-section">Nouvelle entrée financière</h2>
              <button onClick={() => setOpen(false)} className="btn-glass p-2 rounded-lg"><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-muted block mb-1.5">Type</label>
                  <select name="type" className="glass-input" defaultValue="Facture">
                    {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-muted block mb-1.5">Montant *</label>
                  <input name="amount" type="number" step="0.01" min="0" required className="glass-input" placeholder="0.00" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-muted block mb-1.5">Statut</label>
                  <select name="status" className="glass-input" defaultValue="En attente">
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-muted block mb-1.5">Date d&apos;émission</label>
                  <input name="issued_at" type="date" className="glass-input" />
                </div>
              </div>
              <div>
                <label className="label-muted block mb-1.5">Client ID</label>
                <input name="client_id" className="glass-input" placeholder="UUID du client" />
              </div>
              <div>
                <label className="label-muted block mb-1.5">Projet ID</label>
                <input name="project_id" className="glass-input" placeholder="UUID du projet" />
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
