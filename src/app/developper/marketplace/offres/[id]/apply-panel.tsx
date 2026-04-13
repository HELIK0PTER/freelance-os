'use client'

import { useState } from 'react'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { applyToOfferAction } from '@/lib/actions/marketplace'
import { useRouter } from 'next/navigation'
import { SidePanel } from '@/components/ui/side-panel'

interface ApplyPanelProps {
  offerId: string
  offerTitle: string
  hasApplied: boolean
}

export function ApplyPanel({ offerId, offerTitle, hasApplied }: ApplyPanelProps) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    formData.set('offer_id', offerId)

    const result = await applyToOfferAction(formData) as { error?: Record<string, string[]> | string; success?: boolean }
    setLoading(false)

    if (result.error) {
      const msg = typeof result.error === 'string'
        ? result.error
        : Object.values(result.error).flat().join(', ')
      setError(msg)
    } else {
      setOpen(false)
      router.refresh()
    }
  }

  if (hasApplied) {
    return (
      <div className="glass rounded-xl p-4 border border-[rgba(167,139,250,0.2)] bg-[var(--accent-purple)]">
        <p className="text-sm text-[rgba(167,139,250,0.9)] font-medium">
          Vous avez d&eacute;j&agrave; candidat&eacute; &agrave; cette offre
        </p>
        <p className="text-[11px] text-[var(--text-tertiary)] mt-1">
          Votre candidature est en cours d&apos;examen.
        </p>
      </div>
    )
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-glass btn-primary flex items-center gap-2 w-full justify-center">
        <MaterialIcon name="send" size={14} />
        Candidater
      </button>

      <SidePanel
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Candidater"
        subtitle={offerTitle}
        error={error}
        formId="apply-form"
        submitLabel="Envoyer ma candidature"
        loading={loading}
      >
        <form id="apply-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-muted block mb-1.5">Message de motivation</label>
            <textarea
              name="message"
              className="glass-input min-h-[180px]"
              placeholder="Pr&eacute;sentez-vous : exp&eacute;rience, comp&eacute;tences, motivation..."
            />
            <p className="text-[10px] text-[var(--text-tertiary)] mt-1.5">
              Un bon message augmente vos chances d&apos;&ecirc;tre s&eacute;lectionn&eacute;.
            </p>
          </div>

          <div className="glass rounded-xl p-4 border border-[rgba(0,122,255,0.15)] bg-[var(--accent-blue)]">
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              L&apos;auteur de l&apos;offre recevra votre candidature et pourra consulter votre profil.
            </p>
          </div>
        </form>
      </SidePanel>
    </>
  )
}
