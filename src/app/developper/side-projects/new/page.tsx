'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { createSideProjectAction } from '@/lib/actions/side-projects'
import { PageHeader } from '@/components/ui/PageHeader'

const STEPS = [
  { key: 'type', title: 'Type de projet', description: 'Quel genre de projet souhaitez-vous lancer ?' },
  { key: 'niche', title: 'Niche', description: 'Quel marché ou domaine ciblez-vous ?' },
  { key: 'context', title: 'Contexte', description: 'Quel est le contexte de ce projet ?' },
  { key: 'idea', title: 'Idée', description: 'Décrivez votre idée en détail.' },
  { key: 'stack', title: 'Stack technique', description: 'Quelles technologies allez-vous utiliser ?' },
  { key: 'business_model', title: 'Business Model', description: 'Comment comptez-vous monétiser ?' },
  { key: 'priority', title: 'Priorité', description: 'Quel est le niveau de priorité ?' },
  { key: 'meta', title: 'Nom & Liens', description: 'Donnez un nom et ajoutez des ressources.' },
] as const

const TYPE_OPTIONS = ['SaaS', 'Outil', 'App Mobile', 'Site Web', 'Contenu', 'Autre']
const MODEL_OPTIONS = ['Freemium', 'Abonnement', 'One-shot', 'Ads', 'Marketplace', 'Autre']
const PRIORITY_OPTIONS = ['En réflexion', 'Bientôt', 'En cours', 'Lancé', 'Abandonné']

interface FormData {
  type: string
  niche: string
  context: string
  idea: string
  stack: string
  business_model: string
  priority: string
  name: string
  links: string
}

export default function NewSideProjectPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState<FormData>({
    type: '',
    niche: '',
    context: '',
    idea: '',
    stack: '',
    business_model: '',
    priority: '',
    name: '',
    links: '',
  })

  const updateField = useCallback((field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError(null)
  }, [])

  const stackTags = formData.stack
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  const canProceed = (): boolean => {
    if (currentStep === 7) return formData.name.trim().length > 0
    return true
  }

  const handleNext = () => {
    if (currentStep < 7) {
      setCurrentStep((prev) => prev + 1)
    }
  }

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1)
    }
  }

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      setError('Le nom du projet est requis.')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const payload: Record<string, unknown> = {
        name: formData.name.trim(),
        type: formData.type || undefined,
        niche: formData.niche || undefined,
        context: formData.context || undefined,
        idea: formData.idea || undefined,
        stack: stackTags.length > 0 ? stackTags : undefined,
        business_model: formData.business_model || undefined,
        priority: formData.priority || undefined,
        links: formData.links ? formData.links.trim() : undefined,
      }

      const result = await createSideProjectAction(payload)

      if (result && 'error' in result && result.error) {
        const errorObj = result.error as Record<string, string[]>
        const firstError = Object.values(errorObj).flat()[0]
        setError(firstError || 'Une erreur est survenue.')
        setIsSubmitting(false)
        return
      }

      router.push('/developper/side-projects')
    } catch {
      setError('Une erreur inattendue est survenue.')
      setIsSubmitting(false)
    }
  }

  const isLastStep = currentStep === 7

  const renderSelectGrid = (options: string[], field: keyof FormData) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => updateField(field, formData[field] === option ? '' : option)}
          className={`glass-card glass-wet px-4 py-3 text-sm font-medium text-center transition-all hover:-translate-y-0.5 ${
            formData[field] === option
              ? 'ring-2 ring-[rgba(99,179,237,0.5)] bg-[rgba(99,179,237,0.08)]'
              : ''
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  )

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return renderSelectGrid(TYPE_OPTIONS, 'type')

      case 1:
        return (
          <input
            type="text"
            value={formData.niche}
            onChange={(e) => updateField('niche', e.target.value)}
            placeholder="Ex: Productivité, Fintech, Santé..."
            className="glass-input w-full"
          />
        )

      case 2:
        return (
          <textarea
            value={formData.context}
            onChange={(e) => updateField('context', e.target.value)}
            placeholder="Décrivez le contexte, le problème identifié..."
            className="glass-input w-full min-h-[140px] resize-y"
            rows={5}
          />
        )

      case 3:
        return (
          <textarea
            value={formData.idea}
            onChange={(e) => updateField('idea', e.target.value)}
            placeholder="Décrivez votre idée, la solution envisagée..."
            className="glass-input w-full min-h-[140px] resize-y"
            rows={5}
          />
        )

      case 4:
        return (
          <div className="flex flex-col gap-3">
            <input
              type="text"
              value={formData.stack}
              onChange={(e) => updateField('stack', e.target.value)}
              placeholder="Next.js, Supabase, Tailwind... (séparées par des virgules)"
              className="glass-input w-full"
            />
            {stackTags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {stackTags.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-[rgba(99,179,237,0.1)] text-[var(--text-secondary)] border border-[rgba(99,179,237,0.15)]"
                  >
                    {tech}
                    <button
                      type="button"
                      onClick={() => {
                        const updated = stackTags
                          .filter((t) => t !== tech)
                          .join(', ')
                        updateField('stack', updated)
                      }}
                      className="hover:text-[var(--text-primary)] transition-colors"
                    >
                      <MaterialIcon name="close" size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        )

      case 5:
        return renderSelectGrid(MODEL_OPTIONS, 'business_model')

      case 6:
        return renderSelectGrid(PRIORITY_OPTIONS, 'priority')

      case 7:
        return (
          <div className="flex flex-col gap-5">
            <div>
              <label className="label-muted block mb-2">
                Nom du projet <span className="text-[rgba(248,113,113,0.95)]">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="Mon super projet..."
                className="glass-input w-full"
                required
              />
            </div>
            <div>
              <label className="label-muted block mb-2">
                Liens / Ressources
              </label>
              <textarea
                value={formData.links}
                onChange={(e) => updateField('links', e.target.value)}
                placeholder="URLs, références, notes... (texte libre ou JSON)"
                className="glass-input w-full min-h-[100px] resize-y"
                rows={4}
              />
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="flex flex-col h-full animate-fade-in">
      <div className="mb-8">
        <PageHeader
          title="Nouveau Side Project"
          subtitle="Assistant de création en 8 étapes."
          backHref="/developper/side-projects"
        />
      </div>

      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex items-center gap-1.5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className="h-1 flex-1 rounded-full transition-all duration-300"
              style={{
                background:
                  i <= currentStep
                    ? 'rgba(99,179,237,0.6)'
                    : 'rgba(0,0,0,0.06)',
              }}
            />
          ))}
        </div>
      </div>

      {/* Step content */}
      <div className="flex-1 flex items-start justify-center">
        <div className="w-full max-w-2xl">
          <div
            key={currentStep}
            className="glass-card p-8"
            style={{
              animation: 'fadeSlideIn 0.3s ease-out forwards',
            }}
          >
            {/* Step indicator */}
            <span className="label-muted mb-3 block">
              &Eacute;tape {currentStep + 1} / {STEPS.length}
            </span>

            {/* Step title */}
            <h2 className="heading-section text-xl mb-1">
              {STEPS[currentStep].title}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mb-6">
              {STEPS[currentStep].description}
            </p>

            {/* Step input */}
            {renderStepContent()}

            {/* Error */}
            {error && (
              <p className="text-sm text-[rgba(248,113,113,0.95)] mt-4">
                {error}
              </p>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8 pt-5 border-t border-[rgba(0,0,0,0.05)]">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentStep === 0}
                className="btn-glass inline-flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <MaterialIcon name="arrow_back" size={16} />
                Pr&eacute;c&eacute;dent
              </button>

              {isLastStep ? (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!canProceed() || isSubmitting}
                  className="btn-glass btn-primary inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <MaterialIcon name="auto_awesome" size={16} />
                  {isSubmitting ? 'Création...' : 'Créer le projet'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-glass btn-primary inline-flex items-center gap-2"
                >
                  Suivant
                  <MaterialIcon name="arrow_forward" size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Keyframe for step transitions */}
      <style jsx>{`
        @keyframes fadeSlideIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}
