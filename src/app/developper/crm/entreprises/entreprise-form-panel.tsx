'use client'

import { useState } from 'react'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { createEntrepriseAction } from '@/lib/actions/entreprises'
import { useRouter } from 'next/navigation'
import { SidePanel } from '@/components/ui/side-panel'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function EntrepriseFormPanel() {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    const result = await createEntrepriseAction(formData)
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
        <MaterialIcon name="add" size={16} /> Nouvelle entreprise
      </button>

      <SidePanel
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Nouvelle entreprise"
        error={error}
        formId="entreprise-form"
        minWidth="420px"
      >
        <form id="entreprise-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-muted block mb-1.5">Nom *</label>
            <input name="name" required className="glass-input" placeholder="Nom de l'entreprise" />
          </div>
          <div>
            <label className="label-muted block mb-1.5">Type</label>
            <Select name="type" defaultValue="PME">
              <SelectTrigger className="glass-input h-10 w-full text-left">
                <SelectValue placeholder="Type..." />
              </SelectTrigger>
              <SelectContent className="glass-strong">
                <SelectItem value="Agence">Agence</SelectItem>
                <SelectItem value="PME">PME</SelectItem>
                <SelectItem value="TPE/Startup">TPE/Startup</SelectItem>
                <SelectItem value="Freelance">Freelance</SelectItem>
                <SelectItem value="Particulier">Particulier</SelectItem>
                <SelectItem value="Autre">Autre</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="label-muted block mb-1.5">Email</label>
            <input name="email" type="email" className="glass-input" placeholder="contact@entreprise.com" />
          </div>
          <div>
            <label className="label-muted block mb-1.5">Téléphone</label>
            <input name="phone" className="glass-input" placeholder="+33 1 23 45 67 89" />
          </div>
          <div>
            <label className="label-muted block mb-1.5">Site web</label>
            <input name="website" className="glass-input" placeholder="https://..." />
          </div>
          <div>
            <label className="label-muted block mb-1.5">Adresse</label>
            <input name="address" className="glass-input" placeholder="Adresse postale" />
          </div>
          <div>
            <label className="label-muted block mb-1.5">SIRET</label>
            <input name="siret" className="glass-input" placeholder="123 456 789 00012" />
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
