'use client'

import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { createTicketAction } from '@/lib/actions/tickets'
import { useRouter } from 'next/navigation'

export function TicketFormDialog() {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    await createTicketAction(formData)
    setOpen(false)
    router.refresh()
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-glass btn-primary">
        <Plus size={16} /> Nouveau ticket
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="glass-strong rounded-2xl p-6 w-full max-w-lg relative z-10 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="heading-section">Nouveau ticket</h2>
              <button onClick={() => setOpen(false)} className="btn-glass p-2 rounded-lg"><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label-muted block mb-1.5">Titre *</label>
                <input name="title" required className="glass-input" placeholder="Titre du ticket" />
              </div>
              <div>
                <label className="label-muted block mb-1.5">Description</label>
                <textarea name="description" className="glass-input min-h-[80px]" placeholder="Description..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-muted block mb-1.5">Priorité</label>
                  <select name="priority" className="glass-input" defaultValue="Moyenne">
                    {['Basse', 'Moyenne', 'Haute', 'Urgente'].map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-muted block mb-1.5">Scope</label>
                  <input name="scope" className="glass-input" placeholder="Bug, Feature..." />
                </div>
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
