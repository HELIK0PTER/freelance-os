'use client'

import { useState, useEffect } from 'react'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { createCollaborationOfferAction } from '@/lib/actions/marketplace'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { SidePanel } from '@/components/ui/side-panel'

const OFFER_TYPES = [
  { value: 'recherche_partenaire', label: 'Recherche de partenaire', desc: 'Collaborer sur un projet commun' },
  { value: 'projet_collaboratif', label: 'Projet collaboratif', desc: 'Inviter sur un projet existant' },
  { value: 'cession', label: 'Cession de devis', desc: 'Transférer un projet/devis' },
] as const

const SKILL_SUGGESTIONS = [
  'React', 'Next.js', 'TypeScript', 'Node.js', 'Python', 'Vue.js',
  'React Native', 'Flutter', 'UI/UX', 'PostgreSQL', 'DevOps',
  'Tailwind', 'GraphQL', 'AWS', 'Docker', 'Figma',
]

interface Project {
  id: string
  name: string
  budget: number | null
}

export function ProposePanel({ targetDevName }: { targetDevName: string }) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [offerType, setOfferType] = useState<string>('recherche_partenaire')
  const [skills, setSkills] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState('')
  const [projects, setProjects] = useState<Project[]>([])
  const router = useRouter()

  // Charger les projets de l'utilisateur courant à l'ouverture
  useEffect(() => {
    if (!open) return
    const supabase = createClient()
    supabase
      .from('projects')
      .select('id, name, budget')
      .in('bucket', ['active', 'ideas'])
      .order('name')
      .then(({ data }) => setProjects(data ?? []))
  }, [open])

  function addSkill(skill: string) {
    const trimmed = skill.trim()
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed])
    }
    setSkillInput('')
  }

  function removeSkill(skill: string) {
    setSkills(skills.filter((s) => s !== skill))
  }

  function handleSkillKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addSkill(skillInput)
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    formData.set('skills_needed', skills.join(','))

    const result = await createCollaborationOfferAction(formData) as { error?: Record<string, string[]> | string; success?: boolean }
    setLoading(false)

    if (result.error) {
      const msg = typeof result.error === 'string'
        ? result.error
        : Object.values(result.error).flat().join(', ')
      setError(msg)
    } else {
      setOpen(false)
      setSkills([])
      setOfferType('recherche_partenaire')
      router.refresh()
    }
  }

  const filteredSuggestions = SKILL_SUGGESTIONS.filter(
    (s) => !skills.includes(s) && s.toLowerCase().includes(skillInput.toLowerCase())
  )

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="btn-glass btn-primary w-full flex items-center justify-center gap-2 text-sm"
      >
        <MaterialIcon name="handshake" size={15} />
        Proposer une collaboration
      </button>

      <SidePanel
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Proposer une collaboration"
        subtitle={`Destinataire : ${targetDevName}`}
        error={error}
        formId="propose-collab-form"
        submitLabel="Publier l'offre"
        loading={loading}
        minWidth="440px"
      >
        <form id="propose-collab-form" onSubmit={handleSubmit} className="space-y-4">
          {/* Type */}
          <div>
            <label className="label-muted block mb-2">Type d&apos;offre *</label>
            <div className="space-y-2">
              {OFFER_TYPES.map((t) => (
                <label
                  key={t.value}
                  className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 ${
                    offerType === t.value
                      ? 'glass-strong border border-[rgba(99,179,237,0.3)] shadow-sm'
                      : 'glass hover:bg-[var(--glass-bg-hover)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="offer_type"
                    value={t.value}
                    checked={offerType === t.value}
                    onChange={(e) => setOfferType(e.target.value)}
                    className="mt-0.5 accent-[rgba(99,179,237,0.9)]"
                  />
                  <div>
                    <span className="text-sm font-medium text-[var(--text-primary)]">{t.label}</span>
                    <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5">{t.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Titre */}
          <div>
            <label className="label-muted block mb-1.5">Titre *</label>
            <input
              name="title"
              required
              className="glass-input"
              placeholder={`Collaboration avec ${targetDevName}`}
            />
          </div>

          {/* Description */}
          <div>
            <label className="label-muted block mb-1.5">Description *</label>
            <textarea
              name="description"
              required
              className="glass-input min-h-[100px]"
              defaultValue={`Proposition de collaboration adressée à ${targetDevName}.\n\n`}
              placeholder="Décrivez le contexte, les objectifs..."
            />
          </div>

          {/* Projet lié */}
          {(offerType === 'cession' || offerType === 'projet_collaboratif') && (
            <div>
              <label className="label-muted block mb-1.5">
                Projet lié {offerType === 'cession' ? '*' : '(optionnel)'}
              </label>
              <select
                name="project_id"
                required={offerType === 'cession'}
                className="glass-input w-full"
              >
                <option value="">— Sélectionner un projet —</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}{p.budget ? ` (${p.budget.toLocaleString('fr-FR')} €)` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Skills */}
          <div>
            <label className="label-muted block mb-1.5">Compétences recherchées</label>
            <div className="space-y-2">
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="badge-glass bg-[var(--accent-blue)] border border-[rgba(99,179,237,0.15)] text-[rgba(99,179,237,0.9)] text-[11px] flex items-center gap-1 pr-1"
                    >
                      <MaterialIcon name="label" size={9} />
                      {skill}
                      <button type="button" onClick={() => removeSkill(skill)} className="ml-0.5 hover:text-[var(--text-primary)] transition-colors">
                        <MaterialIcon name="close" size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <div className="relative">
                <input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={handleSkillKeyDown}
                  className="glass-input"
                  placeholder="React, Node.js... (Entrée pour ajouter)"
                />
                {skillInput.length > 0 && filteredSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 glass-strong rounded-xl border border-[var(--glass-border)] py-1 z-10 max-h-[150px] overflow-y-auto">
                    {filteredSuggestions.slice(0, 6).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => addSkill(s)}
                        className="w-full text-left px-3 py-1.5 text-sm text-[var(--text-secondary)] hover:bg-[var(--glass-bg-hover)] transition-colors"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Budget & durée */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-muted block mb-1.5">Budget indicatif</label>
              <input name="budget_range" className="glass-input" placeholder="5k – 12k €" />
            </div>
            <div>
              <label className="label-muted block mb-1.5">Durée estimée</label>
              <input name="duration_estimate" className="glass-input" placeholder="2-3 mois" />
            </div>
          </div>

          {/* Commission */}
          {offerType === 'cession' && (
            <div>
              <label className="label-muted block mb-1.5">Commission apporteur (%)</label>
              <input name="commission_rate" type="number" min="0" max="50" step="0.5" className="glass-input" placeholder="10" />
            </div>
          )}

          {/* Remote */}
          <label className="flex items-center gap-3 glass rounded-xl p-3 cursor-pointer hover:bg-[var(--glass-bg-hover)] transition-all">
            <input type="checkbox" name="remote_ok" value="true" defaultChecked className="accent-[rgba(99,179,237,0.9)] w-4 h-4" />
            <div>
              <span className="text-sm font-medium text-[var(--text-primary)]">Télétravail possible</span>
              <p className="text-[11px] text-[var(--text-tertiary)]">Le partenaire peut travailler à distance</p>
            </div>
          </label>
        </form>
      </SidePanel>
    </>
  )
}
