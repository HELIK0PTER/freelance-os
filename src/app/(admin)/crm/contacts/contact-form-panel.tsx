'use client'

import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { createContactAction } from '@/lib/actions/contacts'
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
 * ContactFormPanel
 *
 * Formulaire de création d'un contact qui s'ouvre en panel glissant
 * depuis la droite de l'écran (SidePanel pattern — voir CLAUDE.md).
 * Remplace l'ancienne modale centrée (contact-form-dialog.tsx).
 */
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
      {/* Trigger */}
      <button onClick={() => setOpen(true)} className="btn-glass btn-primary">
        <Plus size={16} /> Nouveau contact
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
                <h2 className="heading-section">Nouveau contact</h2>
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
                    <input
                      name="email"
                      type="email"
                      required
                      className="glass-input"
                      placeholder="email@example.com"
                    />
                  </div>
                  <div>
                    <label className="label-muted block mb-1.5">Téléphone</label>
                    <input name="phone" className="glass-input" placeholder="+33..." />
                  </div>
                  <div>
                    <label className="label-muted block mb-1.5">Rôle</label>
                    <input
                      name="role"
                      className="glass-input"
                      placeholder="CEO, CTO, Chef de projet..."
                    />
                  </div>
                </form>
              </div>

              {/* Sticky footer */}
              <div className="px-6 py-4 border-t border-[var(--glass-border)] flex justify-end gap-3">
                <button type="button" onClick={() => setOpen(false)} className="btn-glass">
                  Annuler
                </button>
                <button type="submit" form="contact-form" className="btn-glass btn-primary">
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
