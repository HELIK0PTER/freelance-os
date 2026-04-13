'use client'

import { useState } from 'react'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { createTaskAction } from '@/lib/actions/tasks'
import { useRouter } from 'next/navigation'
import { SidePanel } from '@/components/ui/side-panel'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function TaskFormPanel() {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    const result = await createTaskAction(formData) as { error?: unknown; success?: boolean }
    if (result?.error) {
      setError(typeof result.error === 'string' ? result.error : 'Erreur lors de la création')
    } else {
      setOpen(false)
      router.refresh()
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-glass btn-primary">
        <MaterialIcon name="add" size={16} /> Nouvelle tâche
      </button>

      <SidePanel
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Nouvelle tâche"
        error={error}
        formId="task-form"
      >
        <form id="task-form" onSubmit={handleSubmit} className="space-y-4">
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
              <Select name="priority" defaultValue="Moyenne">
                <SelectTrigger className="glass-input h-10 w-full text-left">
                  <SelectValue placeholder="Priorité" />
                </SelectTrigger>
                <SelectContent className="glass-strong">
                  {['Basse', 'Moyenne', 'Haute', 'Urgente'].map(p => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="label-muted block mb-1.5">Statut</label>
              <Select name="status" defaultValue="Backlog">
                <SelectTrigger className="glass-input h-10 w-full text-left">
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent className="glass-strong">
                  {['Backlog', 'En cours', 'À tester', 'Terminé'].map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
        </form>
      </SidePanel>
    </>
  )
}
