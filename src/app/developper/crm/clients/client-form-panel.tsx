'use client'

import { useState } from 'react'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { createClientAction } from '@/lib/actions/clients'
import { useRouter } from 'next/navigation'
import { SidePanel } from '@/components/ui/side-panel'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function ClientFormPanel() {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    const result = await createClientAction(formData)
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
        <MaterialIcon name="add" size={16} /> Nouveau client
      </button>

      <SidePanel
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Nouveau client"
        error={error}
        formId="client-form"
      >
        <form id="client-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-muted block mb-1.5">Nom *</label>
            <input name="name" required className="glass-input" placeholder="Nom du client" />
          </div>
          <div>
            <label className="label-muted block mb-1.5">Statut</label>
            <Select name="status" defaultValue="Client Actif">
              <SelectTrigger className="glass-input h-10 w-full text-left">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent className="glass-strong">
                <SelectItem value="Lead">Lead</SelectItem>
                <SelectItem value="Prospect">Prospect</SelectItem>
                <SelectItem value="Client Actif">Client Actif</SelectItem>
                <SelectItem value="Ancien Client">Ancien Client</SelectItem>
                <SelectItem value="Autre">Autre</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="label-muted block mb-1.5">Type de client</label>
            <Select name="type" defaultValue="PME">
              <SelectTrigger className="glass-input h-10 w-full text-left">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent className="glass-strong">
                <SelectItem value="Agence">Agence</SelectItem>
                <SelectItem value="PME">PME</SelectItem>
                <SelectItem value="TPE/Startup">TPE/Startup</SelectItem>
                <SelectItem value="Freelance">Freelance</SelectItem>
                <SelectItem value="Particulier">Particulier</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="label-muted block mb-1.5">Email entreprise</label>
            <input name="company_email" type="email" className="glass-input" placeholder="contact@entreprise.com" />
          </div>
          <div>
            <label className="label-muted block mb-1.5">Site web</label>
            <input name="website" className="glass-input" placeholder="https://..." />
          </div>
          <div>
            <label className="label-muted block mb-1.5">Réseau préféré</label>
            <Select name="preferred_network" defaultValue="mail">
              <SelectTrigger className="glass-input h-10 w-full text-left">
                <SelectValue placeholder="Réseau..." />
              </SelectTrigger>
              <SelectContent className="glass-strong">
                <SelectItem value="whatsapp">WhatsApp</SelectItem>
                <SelectItem value="insta">Instagram</SelectItem>
                <SelectItem value="mail">Email</SelectItem>
                <SelectItem value="sms">SMS</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="label-muted block mb-1.5">Lien de communication</label>
            <input name="communication_link" className="glass-input" placeholder="Lien WhatsApp, profile Insta..." />
          </div>
          <div>
            <label className="label-muted block mb-1.5">Dernier contact</label>
            <div className="flex gap-2">
              <input name="last_contact_date" type="date" className="glass-input flex-1" />
              <button
                type="button"
                className="btn-glass px-3"
                onClick={(e) => {
                  const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                  if (input) input.value = new Date().toISOString().split('T')[0];
                }}
                title="Actualiser à aujourd'hui"
              >
                Auj.
              </button>
            </div>
          </div>
          <div>
            <label className="label-muted block mb-1.5">Notes</label>
            <textarea name="notes" className="glass-input min-h-[100px]" placeholder="Notes..." />
          </div>
        </form>
      </SidePanel>
    </>
  )
}
