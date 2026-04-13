'use client'

import { useState } from 'react'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { createCampaignAction } from '@/lib/actions/campaigns'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function RechercheFormPanel() {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    const result = await createCampaignAction(formData)
    if ('error' in result && result.error) {
      setError('Erreur lors de la création de la recherche.')
    } else {
      setOpen(false)
      router.refresh()
    }
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-glass btn-primary">
        <MaterialIcon name="add" size={16} /> Nouvelle recherche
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
              className="fixed top-0 right-0 h-full w-1/3 min-w-[420px] z-50 bg-[var(--bg-secondary)] shadow-2xl flex flex-col"
              style={{
                borderLeft: '1px solid var(--glass-border)',
                boxShadow: '-8px 0 40px rgba(31, 38, 135, 0.10)',
              }}
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--glass-border)]">
                <h2 className="heading-section">Nouvelle recherche</h2>
                <button onClick={() => setOpen(false)} className="btn-glass p-2 rounded-lg" aria-label="Fermer">
                  <MaterialIcon name="close" size={16} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                {error && (
                  <div className="p-3 rounded-lg bg-[rgba(248,113,113,0.1)] border border-[rgba(248,113,113,0.2)] text-[rgba(248,113,113,0.9)] text-sm">
                    {error}
                  </div>
                )}

                <form id="recherche-form" onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="label-muted block mb-1.5">Nom de la recherche *</label>
                    <input name="name" required className="glass-input" placeholder="Ex: LinkedIn — CTOs startups IDF" />
                  </div>

                  <div>
                    <label className="label-muted block mb-1.5">Catégorie</label>
                    <Select name="category" defaultValue="active">
                      <SelectTrigger className="glass-input h-10 w-full text-left">
                        <SelectValue placeholder="Catégorie..." />
                      </SelectTrigger>
                      <SelectContent className="glass-strong">
                        <SelectItem value="active">Pro-active — Prospection directe</SelectItem>
                        <SelectItem value="semi-passive">Semi-passive — Publications attractives</SelectItem>
                        <SelectItem value="passive">Passive — Les gens viennent à vous</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-muted block mb-1.5">Méthode</label>
                      <Select name="type" defaultValue="cold-email">
                        <SelectTrigger className="glass-input h-10 w-full text-left">
                          <SelectValue placeholder="Méthode..." />
                        </SelectTrigger>
                        <SelectContent className="glass-strong">
                          <SelectItem value="cold-email">Cold Email</SelectItem>
                          <SelectItem value="cold-call">Cold Call</SelectItem>
                          <SelectItem value="linkedin">LinkedIn</SelectItem>
                          <SelectItem value="malt">Malt</SelectItem>
                          <SelectItem value="reseau-social">Réseau Social</SelectItem>
                          <SelectItem value="evenement">Événement</SelectItem>
                          <SelectItem value="salon">Salon</SelectItem>
                          <SelectItem value="referral">Bouche-à-oreille</SelectItem>
                          <SelectItem value="site-web">Site Web</SelectItem>
                          <SelectItem value="other">Autre</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="label-muted block mb-1.5">Statut</label>
                      <Select name="status" defaultValue="Planifiée">
                        <SelectTrigger className="glass-input h-10 w-full text-left">
                          <SelectValue placeholder="Statut..." />
                        </SelectTrigger>
                        <SelectContent className="glass-strong">
                          <SelectItem value="Planifiée">Planifiée</SelectItem>
                          <SelectItem value="Active">Active</SelectItem>
                          <SelectItem value="Terminée">Terminée</SelectItem>
                          <SelectItem value="En pause">En pause</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-muted block mb-1.5">Numéro de vague</label>
                      <input name="wave_number" type="number" min="1" className="glass-input" placeholder="1" />
                    </div>
                    <div>
                      <label className="label-muted block mb-1.5">Cible (nb contacts)</label>
                      <input name="target_count" type="number" min="1" className="glass-input" placeholder="50" />
                    </div>
                  </div>
                </form>
              </div>

              <div className="px-6 py-4 border-t border-[var(--glass-border)] flex justify-end gap-3">
                <button type="button" onClick={() => setOpen(false)} className="btn-glass">
                  Annuler
                </button>
                <button type="submit" form="recherche-form" className="btn-glass btn-primary">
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
