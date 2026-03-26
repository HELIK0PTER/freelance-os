'use client'

import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { createProjectAction } from '@/lib/actions/projects'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function ProjectFormPanel() {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    const result = await createProjectAction(formData)
    if ('error' in result && result.error) {
      setError(typeof result.error === 'string' ? result.error : 'Erreur lors de la création')
    } else {
      setOpen(false)
      router.refresh()
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-glass px-4 py-2 flex items-center gap-2 group">
        <Plus size={16} className="text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors" />
        <span>Nouveau Projet</span>
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
              onClick={() => setOpen(false)}
              aria-hidden
            />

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
              <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--glass-border)]">
                <h2 className="heading-section">Nouveau projet</h2>
                <button
                  onClick={() => setOpen(false)}
                  className="btn-glass p-2 rounded-lg"
                  aria-label="Fermer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                {error && (
                  <div className="p-3 rounded-lg bg-[rgba(248,113,113,0.1)] border border-[rgba(248,113,113,0.2)] text-[rgba(248,113,113,0.9)] text-sm">
                    {error}
                  </div>
                )}

                <form id="project-form" onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="label-muted block mb-1.5">Nom du projet *</label>
                    <input name="name" required className="glass-input" placeholder="Ex: Refonte Site E-commerce" />
                  </div>
                  
                  <div>
                    <label className="label-muted block mb-1.5">Client associé (Optionnel)</label>
                    <input name="client_id" className="glass-input" placeholder="L'ID du client (à venir : liste déroulante)" />
                    <p className="text-[10px] opacity-60 mt-1">Laissez vide pour un projet personnel.</p>
                  </div>

                  <div>
                    <label className="label-muted block mb-1.5">Statut</label>
                    <Select name="status" defaultValue="Pourparlers">
                      <SelectTrigger className="glass-input h-10 w-full text-left">
                        <SelectValue placeholder="Statut" />
                      </SelectTrigger>
                      <SelectContent className="glass-strong">
                        <SelectItem value="Pourparlers">Pourparlers</SelectItem>
                        <SelectItem value="En cours">En cours</SelectItem>
                        <SelectItem value="En attente">En attente / Bloqué</SelectItem>
                        <SelectItem value="Terminé">Terminé</SelectItem>
                        <SelectItem value="Annulé">Annulé</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label-muted block mb-1.5">Budget (€)</label>
                      <input name="budget" type="number" step="0.01" className="glass-input" placeholder="Ex: 5000" />
                    </div>
                    <div>
                      <label className="label-muted block mb-1.5">Facturation</label>
                      <Select name="billing_type" defaultValue="Forfait">
                        <SelectTrigger className="glass-input h-10 w-full text-left">
                          <SelectValue placeholder="Typologie" />
                        </SelectTrigger>
                        <SelectContent className="glass-strong">
                          <SelectItem value="Forfait">Forfait</SelectItem>
                          <SelectItem value="TJM / Régie">TJM / Régie</SelectItem>
                          <SelectItem value="Abonnement">Abonnement / Récurrent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label-muted block mb-1.5">Date MVP</label>
                      <input name="mvp_date" type="date" className="glass-input" />
                    </div>
                    <div>
                      <label className="label-muted block mb-1.5">Date MEP finale</label>
                      <input name="mep_date" type="date" className="glass-input" />
                    </div>
                  </div>
                </form>
              </div>

              <div className="px-6 py-4 border-t border-[var(--glass-border)] flex justify-end gap-3 z-50 bg-[var(--bg-secondary)] relative">
                <button type="button" onClick={() => setOpen(false)} className="btn-glass">
                  Annuler
                </button>
                <button type="submit" form="project-form" className="btn-glass btn-primary">
                  Créer le projet
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
