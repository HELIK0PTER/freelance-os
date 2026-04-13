'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

export function PasswordForm() {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm]   = useState('')
  const [showPwd, setShowPwd]   = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState<string | null>(null)
  const [success, setSuccess]   = useState(false)

  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.')
      return
    }
    if (password !== confirm) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }

    setLoading(true)
    const { error: err } = await supabase.auth.updateUser({ password })
    setLoading(false)

    if (err) {
      setError(err.message)
    } else {
      setSuccess(true)
      setPassword('')
      setConfirm('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-xl p-3 bg-[rgba(168,56,54,0.08)] border border-[rgba(168,56,54,0.15)] text-[13px] text-[#a83836]">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl p-3 bg-[rgba(52,211,153,0.08)] border border-[rgba(52,211,153,0.2)] text-[13px] text-[rgba(52,211,153,0.9)]">
          ✓ Mot de passe mis à jour avec succès.
        </div>
      )}

      <div>
        <label htmlFor="new_password" className="label-muted block mb-1.5">
          Nouveau mot de passe
        </label>
        <div className="relative">
          <input
            id="new_password"
            type={showPwd ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Au moins 8 caractères"
            className="glass-input w-full pr-10"
            autoComplete="new-password"
          />
          <button
            type="button"
            onClick={() => setShowPwd(!showPwd)}
            aria-label={showPwd ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
          >
            {showPwd ? <MaterialIcon name="visibility_off" size={14} /> : <MaterialIcon name="visibility" size={14} />}
          </button>
        </div>
      </div>

      <div>
        <label htmlFor="confirm_password" className="label-muted block mb-1.5">
          Confirmer le mot de passe
        </label>
        <input
          id="confirm_password"
          type={showPwd ? 'text' : 'password'}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="Répétez le nouveau mot de passe"
          className="glass-input w-full"
          autoComplete="new-password"
        />
      </div>

      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={loading || !password || !confirm}
          className="btn-glass btn-primary flex items-center gap-2 disabled:opacity-50"
        >
          {loading && <MaterialIcon name="progress_activity" size={14} className="animate-spin" />}
          Mettre à jour
        </button>
      </div>
    </form>
  )
}
