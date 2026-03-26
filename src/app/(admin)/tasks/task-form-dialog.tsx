'use client'

import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { createTaskAction } from '@/lib/actions/tasks'
import { useRouter } from 'next/navigation'

export function TaskFormDialog() {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    await createTaskAction(formData)
    setOpen(false)
    router.refresh()
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-glass btn-primary">
        <Plus size={16} /> Nouvelle tâche
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="glass-strong rounded-2xl p-6 w-full max-w-lg relative z-10 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="heading-section">Nouvelle tâche</h2>
              <button onClick={() => setOpen(false)} className="btn-glass p-2 rounded-lg"><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label-muted block mb-1.5">ID Projet *</label>
                <input name="project_id" required className="glass-input" placeholder="UUID du projet" />
              </div>
              <div>
                <label className="label-muted block mb-1.5">Nom *</label>
                <input name="name" required className="glass-input" placeholder="Nom de la tâche" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-muted block mb-1.5">Priorité</label>
                  <select name="priority" className="glass-input" defaultValue="P2">
                    {['P0', 'P1', 'P2', 'P3'].map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-muted block mb-1.5">Statut</label>
                  <select name="status" className="glass-input" defaultValue="Backlog">
                    {['Backlog', 'En cours', 'À tester', 'Terminé'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-muted block mb-1.5">Heures estimées</label>
                  <input name="estimated_hours" type="number" step="0.5" className="glass-input" placeholder="0" />
                </div>
                <div>
                  <label className="label-muted block mb-1.5">Deadline</label>
                  <input name="deadline" type="date" className="glass-input" />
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
