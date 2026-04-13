'use client'

import { useState } from 'react'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { createFinanceAction } from '@/lib/actions/finances'
import { useRouter } from 'next/navigation'
import { SidePanel } from '@/components/ui/side-panel'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const TYPES = ['Devis', 'Acompte', 'Facture', 'Avoir']
const STATUSES = ['En attente', 'Envoyé', 'Payé', 'En retard']

export function FinanceFormPanel() {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    const result = await createFinanceAction(formData) as { error?: unknown; success?: boolean }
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
        <MaterialIcon name="add" size={16} /> Nouvelle entrée
      </button>

      <SidePanel
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Nouvelle entrée financière"
        error={error}
        formId="finance-form"
      >
        <form id="finance-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-muted block mb-1.5">Type</label>
              <Select name="type" defaultValue="Facture">
                <SelectTrigger className="glass-input h-10 w-full text-left">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent className="glass-strong">
                  {TYPES.map(t => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="label-muted block mb-1.5">Montant *</label>
              <input name="amount" type="number" step="0.01" min="0" required className="glass-input" placeholder="0.00" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-muted block mb-1.5">Statut</label>
              <Select name="status" defaultValue="En attente">
                <SelectTrigger className="glass-input h-10 w-full text-left">
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent className="glass-strong">
                  {STATUSES.map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
        </form>
      </SidePanel>
    </>
  )
}
