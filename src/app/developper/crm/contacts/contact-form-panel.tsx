'use client'

import { useState } from 'react'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { createContactAction } from '@/lib/actions/contacts'
import { useRouter } from 'next/navigation'
import { SidePanel } from '@/components/ui/side-panel'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function ContactFormPanel({ clients }: { clients: { id: string; name: string }[] }) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    const result = await createContactAction(formData)
    if ('error' in result && result.error) {
      setError('Erreur lors de la création')
    } else {
      setOpen(false)
      router.refresh()
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-glass btn-primary">
        <MaterialIcon name="add" size={16} /> Nouveau contact
      </button>

      <SidePanel
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Nouveau contact"
        error={error}
        formId="contact-form"
      >
        <form id="contact-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-muted block mb-1.5">Client *</label>
            <Select name="client_id" required>
              <SelectTrigger className="glass-input h-10 w-full text-left">
                <SelectValue placeholder="Sélectionner un client" />
              </SelectTrigger>
              <SelectContent className="glass-strong">
                {clients.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="label-muted block mb-1.5">Prénom *</label>
            <input name="first_name" required className="glass-input" placeholder="Prénom" />
          </div>
          <div>
            <label className="label-muted block mb-1.5">Nom</label>
            <input name="last_name" className="glass-input" placeholder="Nom de famille" />
          </div>
          <div>
            <label className="label-muted block mb-1.5">Email *</label>
            <input name="email" type="email" required className="glass-input" placeholder="email@example.com" />
          </div>
          <div>
            <label className="label-muted block mb-1.5">Téléphone</label>
            <input name="phone" className="glass-input" placeholder="+33..." />
          </div>
          <div>
            <label className="label-muted block mb-1.5">Rôle</label>
            <input name="role" className="glass-input" placeholder="CEO, CTO, Chef de projet..." />
          </div>
        </form>
      </SidePanel>
    </>
  )
}
