'use client'

import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { createClientAction } from '@/lib/actions/clients'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

/**
 * ClientFormPanel
 *
 * Formulaire de création d'un client qui s'ouvre en panel glissant
 * depuis la droite de l'écran (SidePanel pattern — voir CLAUDE.md).
 * Remplace l'ancienne modale centrée (client-form-dialog.tsx).
 */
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
      {/* Trigger */}
      <button onClick={() => setOpen(true)} className="btn-glass btn-primary">
        <Plus size={16} /> Nouveau client
      </button>

      {/* Overlay + Panel */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
              onClick={() => setOpen(false)}
              aria-hidden
            />

            {/* Side panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-1/3 min-w-[400px] z-50 bg-[var(--bg-secondary)] shadow-2xl flex flex-col"
              style={{
                borderLeft: '1px solid var(--glass-border)',
                boxShadow: '-8px 0 40px rgba(31, 38, 135, 0.10)',
              }}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--glass-border)]">
                <h2 className="heading-section">Nouveau client</h2>
                <button
                  onClick={() => setOpen(false)}
                  className="btn-glass p-2 rounded-lg"
                  aria-label="Fermer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Scrollable content */}
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                {error && (
                  <div className="p-3 rounded-lg bg-[rgba(248,113,113,0.1)] border border-[rgba(248,113,113,0.2)] text-[rgba(248,113,113,0.9)] text-sm">
                    {error}
                  </div>
                )}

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
              </div>

              {/* Sticky footer */}
              <div className="px-6 py-4 border-t border-[var(--glass-border)] flex justify-end gap-3">
                <button type="button" onClick={() => setOpen(false)} className="btn-glass">
                  Annuler
                </button>
                <button type="submit" form="client-form" className="btn-glass btn-primary">
                  Créer
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
