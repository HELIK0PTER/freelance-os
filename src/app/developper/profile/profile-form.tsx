'use client'

import { useState } from 'react'
import { updateProfileAction } from '@/lib/actions/profile'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

interface ProfileFormProps {
  fullName: string | null
  avatarUrl: string | null
}

export function ProfileForm({ fullName, avatarUrl }: ProfileFormProps) {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setSuccess(false)
    setError(null)

    const result = await updateProfileAction(new FormData(e.currentTarget))

    setLoading(false)
    if (result?.error) {
      const msgs = Object.values(result.error).flat()
      setError(msgs[0] ?? 'Une erreur est survenue.')
    } else {
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-xl p-3 bg-[rgba(168,56,54,0.08)] border border-[rgba(168,56,54,0.15)] text-[13px] text-[#a83836]">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="full_name" className="label-muted block mb-1.5">Nom complet</label>
        <input
          id="full_name"
          name="full_name"
          type="text"
          required
          defaultValue={fullName ?? ''}
          placeholder="Prénom Nom"
          className="glass-input w-full"
        />
      </div>

      <div>
        <label htmlFor="avatar_url" className="label-muted block mb-1.5">
          URL de l&apos;avatar
        </label>
        <input
          id="avatar_url"
          name="avatar_url"
          type="url"
          defaultValue={avatarUrl ?? ''}
          placeholder="https://avatars.githubusercontent.com/..."
          className="glass-input w-full"
        />
        <p className="text-[11px] text-[var(--text-tertiary)] mt-1.5">
          Lien vers une image publique (Gravatar, GitHub, etc.)
        </p>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={loading}
          className="btn-glass btn-primary flex items-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <MaterialIcon name="progress_activity" size={14} className="animate-spin" />
          ) : success ? (
            <span className="text-[rgba(52,211,153,0.9)]">✓ Sauvegardé</span>
          ) : (
            <>
              <MaterialIcon name="save" size={14} />
              Sauvegarder
            </>
          )}
        </button>
      </div>
    </form>
  )
}
