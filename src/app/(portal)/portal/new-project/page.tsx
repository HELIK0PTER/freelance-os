'use client'

import { useState } from 'react'
import Link from 'next/link'
import { PageHeader } from '@/components/ui/PageHeader'
import { createLeadRequestAction } from '@/lib/actions/lead-requests'
import { CheckCircle2 } from 'lucide-react'

export default function PortalNewProjectPage() {
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const result = await createLeadRequestAction(formData)

    if (result?.error) {
      const errorMessages = Object.values(result.error).flat()
      setError(errorMessages.join(', '))
      setLoading(false)
      return
    }

    setSubmitted(true)
    setLoading(false)
  }

  if (submitted) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader title="Demande envoyée" />
        <div className="glass-card p-8 text-center">
          <CheckCircle2
            size={48}
            className="mx-auto mb-4"
            strokeWidth={1.2}
            style={{ color: 'rgba(52, 211, 153, 0.9)' }}
          />
          <h2 className="heading-section text-[18px] mb-2">
            Votre demande a été envoyée avec succès
          </h2>
          <p className="text-[var(--text-secondary)] text-[14px] mb-6">
            Nous étudierons votre projet et reviendrons vers vous rapidement.
          </p>
          <Link
            href="/portal"
            className="btn-glass btn-primary inline-block"
          >
            Retour au portail
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Demander un nouveau projet" backHref="/portal/dashboard" />

      <form onSubmit={handleSubmit}>
        <div className="glass-card p-6 space-y-5">
          {error && (
            <div className="rounded-xl bg-[rgba(248,113,113,0.08)] border border-[rgba(248,113,113,0.2)] p-3">
              <p className="text-[rgba(248,113,113,0.9)] text-[13px]">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="contact_name" className="label-muted block mb-1.5">
                Nom *
              </label>
              <input
                id="contact_name"
                name="contact_name"
                type="text"
                required
                placeholder="Votre nom complet"
                className="glass-input w-full"
              />
            </div>

            <div>
              <label htmlFor="email" className="label-muted block mb-1.5">
                Email *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="votre@email.com"
                className="glass-input w-full"
              />
            </div>
          </div>

          <div>
            <label htmlFor="company" className="label-muted block mb-1.5">
              Entreprise
            </label>
            <input
              id="company"
              name="company"
              type="text"
              placeholder="Nom de votre entreprise"
              className="glass-input w-full"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="project_type" className="label-muted block mb-1.5">
                Type de projet
              </label>
              <select
                id="project_type"
                name="project_type"
                defaultValue=""
                className="glass-input w-full appearance-none"
              >
                <option value="" disabled>
                  Sélectionner...
                </option>
                <option value="Site Web">Site Web</option>
                <option value="App Mobile">App Mobile</option>
                <option value="SaaS">SaaS</option>
                <option value="E-commerce">E-commerce</option>
                <option value="Autre">Autre</option>
              </select>
            </div>

            <div>
              <label htmlFor="budget_range" className="label-muted block mb-1.5">
                Budget estimé
              </label>
              <select
                id="budget_range"
                name="budget_range"
                defaultValue=""
                className="glass-input w-full appearance-none"
              >
                <option value="" disabled>
                  Sélectionner...
                </option>
                <option value="< 5k €">&lt; 5k &euro;</option>
                <option value="5k-15k €">5k-15k &euro;</option>
                <option value="15k-50k €">15k-50k &euro;</option>
                <option value="50k+ €">50k+ &euro;</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="timeline" className="label-muted block mb-1.5">
              Délai souhaité
            </label>
            <select
              id="timeline"
              name="timeline"
              defaultValue=""
              className="glass-input w-full appearance-none"
            >
              <option value="" disabled>
                Sélectionner...
              </option>
              <option value="< 1 mois">&lt; 1 mois</option>
              <option value="1-3 mois">1-3 mois</option>
              <option value="3-6 mois">3-6 mois</option>
              <option value="6+ mois">6+ mois</option>
            </select>
          </div>

          <div>
            <label htmlFor="description" className="label-muted block mb-1.5">
              Description du projet
            </label>
            <textarea
              id="description"
              name="description"
              rows={5}
              placeholder="Décrivez votre projet, vos objectifs, vos contraintes..."
              className="glass-input w-full resize-none"
            />
          </div>

          <div>
            <label htmlFor="reference_links" className="label-muted block mb-1.5">
              Références
            </label>
            <textarea
              id="reference_links"
              name="reference_links"
              rows={3}
              placeholder="Liens de référence..."
              className="glass-input w-full resize-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="btn-glass btn-primary w-full disabled:opacity-50"
            >
              {loading ? 'Envoi en cours...' : 'Envoyer la demande'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
