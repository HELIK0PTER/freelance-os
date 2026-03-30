'use client'

import { useState } from 'react'
import { UserPlus, Building2, User, Briefcase, ChevronDown } from 'lucide-react'
import { convertProspectAction } from '@/lib/actions/prospects'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { SidePanel } from '@/components/ui/side-panel'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface ConversionPanelProps {
  prospect: {
    id: string
    name: string
    email: string | null
    company: string | null
    estimated_budget: string | null
    notes: string | null
  }
  entreprises: { id: string; name: string; type: string | null }[]
}

export function ConversionPanel({ prospect, entreprises }: ConversionPanelProps) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [entrepriseMode, setEntrepriseMode] = useState<'new' | 'existing'>(
    prospect.company ? 'new' : 'existing'
  )
  const [showProject, setShowProject] = useState(false)
  const router = useRouter()

  const nameParts = prospect.name.split(' ')
  const firstName = nameParts[0] ?? prospect.name
  const lastName = nameParts.slice(1).join(' ') || ''

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    formData.set('prospect_id', prospect.id)
    formData.set('entreprise_mode', entrepriseMode)
    if (!showProject) formData.delete('create_project')

    const result = await convertProspectAction(formData)
    setLoading(false)
    if ('error' in result && result.error) {
      const errMsg = typeof result.error === 'string'
        ? result.error
        : (result.error._form as string[] | undefined)?.[0] ?? 'Erreur lors de la conversion'
      setError(errMsg)
    } else {
      setOpen(false)
      router.refresh()
    }
  }

  return (
    <>
      <button
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(true) }}
        className="mt-2 w-full btn-glass text-[11px] py-1.5 flex items-center justify-center gap-1.5 text-[rgba(52,211,153,0.9)] border border-[rgba(52,211,153,0.2)] hover:bg-[rgba(52,211,153,0.08)]"
      >
        <UserPlus size={11} />
        Convertir en client
      </button>

      <SidePanel
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Convertir le prospect"
        error={error}
        minWidth="460px"
        footer={
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setOpen(false)} className="btn-glass">
              Annuler
            </button>
            <button
              type="submit"
              form="conversion-form"
              disabled={loading}
              className="btn-glass text-[rgba(52,211,153,0.95)] border-[rgba(52,211,153,0.3)] hover:bg-[rgba(52,211,153,0.08)] font-semibold"
            >
              {loading ? 'Conversion...' : 'Convertir'}
            </button>
          </div>
        }
      >
        <form id="conversion-form" onSubmit={handleSubmit} className="space-y-5">
          {/* SECTION 1: ENTREPRISE */}
          <div className="glass-card p-4 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <Building2 size={14} className="text-blue-400" />
              <span className="heading-section text-[13px]">Entreprise</span>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEntrepriseMode('new')}
                className={`btn-glass text-xs flex-1 ${entrepriseMode === 'new' ? 'btn-primary' : ''}`}
              >
                Nouvelle
              </button>
              <button
                type="button"
                onClick={() => setEntrepriseMode('existing')}
                className={`btn-glass text-xs flex-1 ${entrepriseMode === 'existing' ? 'btn-primary' : ''}`}
              >
                Existante
              </button>
            </div>

            {entrepriseMode === 'new' ? (
              <div className="space-y-3">
                <div>
                  <label className="label-muted block mb-1">Nom *</label>
                  <input name="entreprise_name" defaultValue={prospect.company ?? ''} required className="glass-input" placeholder="Nom de l'entreprise" />
                </div>
                <div>
                  <label className="label-muted block mb-1">Type</label>
                  <Select name="entreprise_type" defaultValue="PME">
                    <SelectTrigger className="glass-input h-9 w-full text-left text-sm">
                      <SelectValue />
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
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="label-muted block mb-1">Site web</label>
                    <input name="entreprise_website" className="glass-input text-sm" placeholder="https://..." />
                  </div>
                  <div>
                    <label className="label-muted block mb-1">Email</label>
                    <input name="entreprise_email" type="email" className="glass-input text-sm" placeholder="contact@..." />
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label className="label-muted block mb-1">Sélectionner une entreprise</label>
                <Select name="entreprise_id">
                  <SelectTrigger className="glass-input h-9 w-full text-left text-sm">
                    <SelectValue placeholder="Choisir..." />
                  </SelectTrigger>
                  <SelectContent className="glass-strong">
                    {entreprises.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.name} {e.type ? `(${e.type})` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* SECTION 2: CONTACT */}
          <div className="glass-card p-4 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <User size={14} className="text-purple-400" />
              <span className="heading-section text-[13px]">Contact</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label-muted block mb-1">Prénom *</label>
                <input name="contact_first_name" defaultValue={firstName} required className="glass-input text-sm" />
              </div>
              <div>
                <label className="label-muted block mb-1">Nom</label>
                <input name="contact_last_name" defaultValue={lastName} className="glass-input text-sm" />
              </div>
            </div>
            <div>
              <label className="label-muted block mb-1">Email</label>
              <input name="contact_email" type="email" defaultValue={prospect.email ?? ''} className="glass-input text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label-muted block mb-1">Téléphone</label>
                <input name="contact_phone" className="glass-input text-sm" placeholder="+33..." />
              </div>
              <div>
                <label className="label-muted block mb-1">Rôle</label>
                <input name="contact_role" className="glass-input text-sm" placeholder="CEO, CTO..." />
              </div>
            </div>
          </div>

          {/* SECTION 3: CLIENT */}
          <div className="glass-card p-4 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <Briefcase size={14} className="text-teal-400" />
              <span className="heading-section text-[13px]">Client</span>
            </div>
            <div>
              <label className="label-muted block mb-1">Nom du client *</label>
              <input name="client_name" defaultValue={prospect.company ?? prospect.name} required className="glass-input text-sm" />
            </div>
            <div>
              <label className="label-muted block mb-1">Statut</label>
              <Select name="client_status" defaultValue="Client Actif">
                <SelectTrigger className="glass-input h-9 w-full text-left text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="glass-strong">
                  <SelectItem value="Client Actif">Client Actif</SelectItem>
                  <SelectItem value="Lead">Lead</SelectItem>
                  <SelectItem value="Prospect">Prospect</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="label-muted block mb-1">Notes</label>
              <textarea
                name="client_notes"
                defaultValue={`Converti depuis prospect: ${prospect.name}${prospect.notes ? `\n\n${prospect.notes}` : ''}`}
                className="glass-input text-sm min-h-[60px]"
              />
            </div>
          </div>

          {/* SECTION 4: PROJET (optionnel) */}
          <div className="glass-card p-4">
            <button
              type="button"
              onClick={() => setShowProject(!showProject)}
              className="flex items-center gap-2 w-full text-left"
            >
              <ChevronDown size={14} className={`transition-transform ${showProject ? 'rotate-180' : ''}`} />
              <span className="heading-section text-[13px]">Créer un projet</span>
              <span className="text-[10px] text-[var(--text-tertiary)] ml-auto">optionnel</span>
            </button>

            <AnimatePresence>
              {showProject && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="space-y-3 pt-3">
                    <input type="hidden" name="create_project" value="on" />
                    <div>
                      <label className="label-muted block mb-1">Nom du projet *</label>
                      <input name="project_name" className="glass-input text-sm" placeholder="Nom du projet" required={showProject} />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="label-muted block mb-1">Type</label>
                        <Select name="project_type" defaultValue="custom">
                          <SelectTrigger className="glass-input h-9 w-full text-left text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="glass-strong">
                            <SelectItem value="custom">Personnalisé</SelectItem>
                            <SelectItem value="saas">SaaS</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="label-muted block mb-1">Budget</label>
                        <input
                          name="project_budget"
                          type="number"
                          defaultValue={prospect.estimated_budget?.replace(/[^\d.]/g, '') ?? ''}
                          className="glass-input text-sm"
                          placeholder="5000"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </form>
      </SidePanel>
    </>
  )
}
