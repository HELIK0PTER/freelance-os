'use client'

import { useState } from 'react'
import Link from 'next/link'
import { PageHeader } from '@/components/ui/PageHeader'
import { createTicketAction } from '@/lib/actions/tickets'
import { CheckCircle2 } from 'lucide-react'

export default function PortalSubmitPage() {
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const result = await createTicketAction(formData)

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
        <PageHeader title="Ticket soumis" />
        <div className="glass-card p-8 text-center">
          <CheckCircle2
            size={48}
            className="mx-auto mb-4"
            strokeWidth={1.2}
            style={{ color: 'rgba(52, 211, 153, 0.9)' }}
          />
          <h2 className="heading-section text-[18px] mb-2">
            Votre ticket a été soumis avec succès
          </h2>
          <p className="text-[var(--text-secondary)] text-[14px] mb-6">
            Nous reviendrons vers vous dès que possible.
          </p>
          <Link
            href="/portal/tickets"
            className="btn-glass btn-primary inline-block"
          >
            Voir mes tickets
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Soumettre un ticket" backHref="/portal/dashboard" />

      <form onSubmit={handleSubmit}>
        <div className="glass-card p-6 space-y-5">
          {error && (
            <div className="rounded-xl bg-[rgba(248,113,113,0.08)] border border-[rgba(248,113,113,0.2)] p-3">
              <p className="text-[rgba(248,113,113,0.9)] text-[13px]">{error}</p>
            </div>
          )}

          <div>
            <label
              htmlFor="title"
              className="label-muted block mb-1.5"
            >
              Titre *
            </label>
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
            <label
              htmlFor="description"
              className="label-muted block mb-1.5"
            >
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={5}
              placeholder="Détaillez votre demande, ajoutez du contexte..."
              className="glass-input w-full resize-none"
            />
          </div>

          <div>
            <label
              htmlFor="priority"
              className="label-muted block mb-1.5"
            >
              Priorité
            </label>
            <select
              id="priority"
              name="priority"
              defaultValue="Moyenne"
              className="glass-input w-full appearance-none"
            >
              <option value="Basse">Basse</option>
              <option value="Moyenne">Moyenne</option>
              <option value="Haute">Haute</option>
              <option value="Urgente">Urgente</option>
            </select>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="btn-glass btn-primary w-full disabled:opacity-50"
            >
              {loading ? 'Envoi en cours...' : 'Soumettre le ticket'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
