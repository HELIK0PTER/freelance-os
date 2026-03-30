'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { PageHeader } from '@/components/ui/PageHeader'
import { createPortalTicketAction } from '@/lib/actions/tickets'
import { getPortalUserProjects } from '@/lib/actions/projects'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CheckCircle2, AlertTriangle } from 'lucide-react'

const PRIORITIES = ['Basse', 'Moyenne', 'Haute', 'Urgente']

const PRIORITY_COLORS: Record<string, string> = {
  Basse:   'rgba(255,255,255,0.30)',
  Moyenne: 'rgba(99,179,237,0.12)',
  Haute:   'rgba(251,191,36,0.15)',
  Urgente: 'rgba(248,113,113,0.15)',
}

type Project = {
  id: string
  name: string
  is_saas: boolean
}

export default function PortalSubmitPage() {
  const [submitted, setSubmitted]             = useState(false)
  const [loading, setLoading]                 = useState(false)
  const [error, setError]                     = useState<string | null>(null)
  const [quotaExceeded, setQuotaExceeded]     = useState(false)
  const [selectedPriority, setSelectedPriority] = useState('Moyenne')
  const [selectedProject, setSelectedProject] = useState<string>('')
  const [projects, setProjects]               = useState<Project[]>([])
  const [projectsLoading, setProjectsLoading] = useState(true)

  useEffect(() => {
    async function loadProjects() {
      const data = await getPortalUserProjects()
      setProjects(data)
      setProjectsLoading(false)
    }
    loadProjects()
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setQuotaExceeded(false)

    const formData = new FormData(e.currentTarget)
    const result = await createPortalTicketAction(formData)

    if (result?.error) {
      setError(typeof result.error === 'string' ? result.error : 'Une erreur est survenue.')
      if ('quotaExceeded' in result && result.quotaExceeded) {
        setQuotaExceeded(true)
      }
      setLoading(false)
      return
    }

    setSubmitted(true)
    setLoading(false)
  }

  if (submitted) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <PageHeader title="Ticket soumis" />
        <div className="glass-card p-8 text-center space-y-5">
          <CheckCircle2
            size={48}
            className="mx-auto"
            strokeWidth={1.2}
            style={{ color: 'rgba(52, 211, 153, 0.9)' }}
          />
          <div>
            <h2 className="heading-section text-[18px] mb-2">
              Votre ticket a été soumis avec succès
            </h2>
            <p className="text-[var(--text-secondary)] text-[14px]">
              Nous reviendrons vers vous dès que possible.
            </p>
          </div>
          <Link href="/portal/tickets" className="btn-glass btn-primary inline-block">
            Voir mes tickets
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader title="Soumettre un ticket" backHref="/portal" />

      <form onSubmit={handleSubmit}>
        <div className="glass-card p-6 space-y-5">
          {error && (
            <div className={`rounded-xl p-4 border flex items-start gap-3 ${
              quotaExceeded
                ? 'bg-[rgba(251,191,36,0.08)] border-[rgba(251,191,36,0.25)]'
                : 'bg-[rgba(248,113,113,0.08)] border-[rgba(248,113,113,0.2)]'
            }`}>
              <AlertTriangle
                size={16}
                className="flex-shrink-0 mt-0.5"
                style={{ color: quotaExceeded ? 'rgba(251,191,36,0.9)' : 'rgba(248,113,113,0.9)' }}
              />
              <div>
                <p
                  className="text-[13px] leading-relaxed"
                  style={{ color: quotaExceeded ? 'rgba(251,191,36,0.9)' : 'rgba(248,113,113,0.9)' }}
                >
                  {error}
                </p>
                {quotaExceeded && (
                  <Link
                    href="/portal/tickets"
                    className="text-[12px] underline mt-1 inline-block"
                    style={{ color: 'rgba(251,191,36,0.7)' }}
                  >
                    Voir mes tickets ouverts →
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* Project selector */}
          <div>
            <label className="label-muted block mb-1.5">Projet *</label>
            {projectsLoading ? (
              <div className="glass-input w-full flex items-center justify-center h-10 rounded-md">
                <span className="text-[var(--text-tertiary)] text-[13px]">Chargement des projets...</span>
              </div>
            ) : projects.length === 0 ? (
              <div className="glass-input w-full flex items-center justify-center h-10 rounded-md">
                <span className="text-[var(--text-tertiary)] text-[13px]">Aucun projet disponible</span>
              </div>
            ) : (
              <>
                <input type="hidden" name="project_id" value={selectedProject} />
                <Select value={selectedProject} onValueChange={setSelectedProject}>
                  <SelectTrigger
                    className="w-full rounded-md border"
                    style={{
                      background: 'var(--glass-bg)',
                      borderColor: 'var(--glass-border)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <SelectValue placeholder="Sélectionnez un projet" />
                  </SelectTrigger>
                  <SelectContent
                    className="rounded-md border"
                    style={{
                      background: 'var(--bg-secondary)',
                      borderColor: 'var(--glass-border)',
                    }}
                  >
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name} {project.is_saas ? '(SaaS)' : '(Personnalisé)'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </>
            )}
          </div>

          <div>
            <label htmlFor="title" className="label-muted block mb-1.5">Titre *</label>
            <input
              id="title"
              name="title"
              type="text"
              required
              placeholder="Décrivez brièvement votre demande"
              className="glass-input w-full"
            />
          </div>

          <div>
            <label htmlFor="description" className="label-muted block mb-1.5">Description</label>
            <textarea
              id="description"
              name="description"
              rows={5}
              placeholder="Détaillez votre demande, ajoutez du contexte..."
              className="glass-input w-full resize-none"
            />
          </div>

          {/* Priority selector — glassmorphism pill buttons */}
          <div>
            <label className="label-muted block mb-2">Priorité</label>
            <input type="hidden" name="priority" value={selectedPriority} />
            <div className="flex gap-2 flex-wrap">
              {PRIORITIES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setSelectedPriority(p)}
                  className="px-4 py-1.5 rounded-lg text-[12px] font-medium transition-all border"
                  style={{
                    background: selectedPriority === p ? PRIORITY_COLORS[p] : 'transparent',
                    borderColor: selectedPriority === p
                      ? 'rgba(0,0,0,0.08)'
                      : 'var(--glass-border)',
                    color: selectedPriority === p
                      ? 'var(--text-primary)'
                      : 'var(--text-tertiary)',
                    transform: selectedPriority === p ? 'scale(1.02)' : 'scale(1)',
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || !selectedProject || projectsLoading}
              className="btn-glass btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                  Envoi en cours...
                </>
              ) : (
                'Soumettre le ticket'
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
