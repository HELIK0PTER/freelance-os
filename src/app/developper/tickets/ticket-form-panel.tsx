'use client'

import { useState } from 'react'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { createTicketAction } from '@/lib/actions/tickets'
import { useRouter } from 'next/navigation'
import { SidePanel } from '@/components/ui/side-panel'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function TicketFormPanel() {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    const result = await createTicketAction(formData) as { error?: unknown; success?: boolean }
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
        <MaterialIcon name="add" size={16} /> Nouveau ticket
      </button>

      <SidePanel
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Nouveau ticket"
        error={error}
        formId="ticket-form"
      >
        <form id="ticket-form" onSubmit={handleSubmit} className="space-y-4">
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
              <label className="label-muted block mb-1.5">Scope</label>
              <input name="scope" className="glass-input" placeholder="Bug, Feature..." />
            </div>
          </div>
        </form>
      </SidePanel>
    </>
  )
}
