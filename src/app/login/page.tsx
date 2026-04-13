'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { AmbientBackground } from '@/components/ui/AmbientBackground'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { toast } from 'sonner'
import { motion } from 'framer-motion'

type AuthMode = 'password' | 'otp'

export default function LoginPage() {
  const [mode, setMode] = useState<AuthMode>('password')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  // Mouse tracking for wet glass effect
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      document.querySelectorAll<HTMLElement>('.glass-wet').forEach((el) => {
        const rect = el.getBoundingClientRect()
        el.style.setProperty('--mouse-x', `${((e.clientX - rect.left) / rect.width) * 100}%`)
        el.style.setProperty('--mouse-y', `${((e.clientY - rect.top) / rect.height) * 100}%`)
      })
    }
    window.addEventListener('mousemove', handler)
    return () => window.removeEventListener('mousemove', handler)
  }, [])

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (authError) throw authError

      toast.success('Connexion réussie')
      router.push('/choose-portal')
      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la connexion')
    } finally {
      setLoading(false)
    }
  }

  const handleOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const { error: authError } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/api/auth/callback?next=/choose-portal`,
        },
      })

      if (authError) throw authError
      setSent(true)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l\'envoi')
    } finally {
      setLoading(false)
    }
  }

  const handleQuickLogin = async (email: string, password: string, label: string, redirect: string) => {
    setLoading(true)
    setError(null)
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (authError) throw authError
      toast.success(`Connecté en tant que ${label}`)
      router.push(redirect)
      router.refresh()
    } catch {
      setError(`Compte introuvable. Lancez "pnpm db:reset" pour le créer.`)
    } finally {
      setLoading(false)
    }
  }

  // Écran de confirmation OTP
  if (sent) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative">
        <AmbientBackground />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          className="w-full max-w-[420px]"
        >
          <div className="glass-card p-10 text-center space-y-5">
            <div className="glass w-16 h-16 rounded-2xl flex items-center justify-center mx-auto">
              <MaterialIcon name="check_circle" size={28} style={{ color: 'rgba(52,211,153,0.9)' }} />
            </div>
            <div>
              <h1 className="heading-display text-[22px] mb-2">Lien envoyé !</h1>
              <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
                Un lien de connexion a été envoyé à <strong>{email}</strong>.
                <br />
                Vérifiez votre boîte email et cliquez sur le lien pour accéder à votre espace.
              </p>
            </div>
            <button
              onClick={() => { setSent(false); setEmail('') }}
              className="btn-glass text-sm"
            >
              Utiliser un autre email
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <AmbientBackground />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        className="w-full max-w-[420px] space-y-6"
      >
        {/* Main card */}
        <div className="glass-card p-8 space-y-7">
          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.4 }}
            className="text-center space-y-3"
          >
            <div
              className="glass w-14 h-14 rounded-2xl flex items-center justify-center mx-auto"
              style={{
                background: 'linear-gradient(135deg, rgba(0,122,255,0.12), rgba(175,82,222,0.10))',
                borderColor: 'rgba(0,122,255,0.20)',
              }}
            >
              {mode === 'password' ? (
                <MaterialIcon name="lock" size={24} style={{ color: 'rgba(0,122,255,0.85)' }} />
              ) : (
                <MaterialIcon name="mail" size={24} style={{ color: 'rgba(0,122,255,0.85)' }} />
              )}
            </div>
            <div>
              <h1 className="heading-display text-[28px]">Freelance OS</h1>
              <p className="text-[var(--text-secondary)] text-[13px] mt-1">
                Connectez-vous pour accéder à votre espace.
              </p>
            </div>
          </motion.div>

          {/* Mode toggle */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="flex gap-1 p-1 glass rounded-xl"
          >
            <button
              type="button"
              onClick={() => { setMode('password'); setError(null) }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-[13px] font-medium transition-all duration-200 ${
                mode === 'password'
                  ? 'bg-white/60 text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
              }`}
            >
              <MaterialIcon name="key" size={14} />
              Mot de passe
            </button>
            <button
              type="button"
              onClick={() => { setMode('otp'); setError(null) }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-[13px] font-medium transition-all duration-200 ${
                mode === 'otp'
                  ? 'bg-white/60 text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
              }`}
            >
              <MaterialIcon name="mail" size={14} />
              Lien magique
            </button>
          </motion.div>

          {/* Form */}
          <motion.form
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25, duration: 0.4 }}
            onSubmit={mode === 'password' ? handlePassword : handleOtp}
            className="space-y-4"
          >
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="p-3 rounded-xl bg-[rgba(168,56,54,0.08)] border border-[rgba(168,56,54,0.15)]"
              >
                <p className="text-[#a83836] text-[13px]">{error}</p>
              </motion.div>
            )}

            <div>
              <label htmlFor="email" className="label-muted block mb-1.5">Email</label>
              <div className="relative">
                <MaterialIcon name="mail" size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] pointer-events-none" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="votre@email.com"
                  className="glass-input w-full pl-10"
                  autoComplete="email"
                />
              </div>
            </div>

            {mode === 'password' && (
              <div>
                <label htmlFor="password" className="label-muted block mb-1.5">Mot de passe</label>
                <div className="relative">
                  <MaterialIcon name="lock" size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] pointer-events-none" />
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="glass-input w-full pl-10"
                    autoComplete="current-password"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !email || (mode === 'password' && !password)}
              className="btn-glass btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
            >
              {loading ? (
                <>
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                  {mode === 'otp' ? 'Envoi en cours...' : 'Connexion...'}
                </>
              ) : mode === 'otp' ? (
                <>
                  <MaterialIcon name="send" size={14} />
                  Recevoir le lien
                </>
              ) : (
                <>
                  <MaterialIcon name="lock" size={14} />
                  Se connecter
                </>
              )}
            </button>
          </motion.form>

          {/* Info contextuelle */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="glass rounded-xl px-4 py-3 border border-[rgba(0,122,255,0.12)] bg-[var(--accent-blue)]"
          >
            <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
              {mode === 'otp'
                ? 'Aucun mot de passe requis. Le lien est valide 1 heure et vous connecte directement à votre espace.'
                : 'Développeurs et clients se connectent ici. Vous serez redirigé vers votre espace automatiquement.'}
            </p>
          </motion.div>

          {/* Dev bypass */}
          {process.env.NODE_ENV === 'development' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.4 }}
            >
              <div className="glass-divider my-1" />
              <div className="pt-3 flex flex-col items-center gap-2.5">
                <span className="label-muted text-[10px]">Zone Dev — Comptes de test</span>
                <div className="w-full grid grid-cols-1 gap-2">
                  <button
                    onClick={() => handleQuickLogin('admin@freelance-os.local', 'admin', 'Admin', '/developper/dashboard')}
                    disabled={loading}
                    className="btn-glass w-full flex items-center justify-center gap-2 text-[13px] disabled:opacity-50"
                    style={{ borderColor: 'rgba(168,56,54,0.25)', color: 'rgba(220,80,80,0.9)' }}
                  >
                    <MaterialIcon name="admin_panel_settings" size={14} />
                    Admin (admin@freelance-os.local)
                  </button>
                  <button
                    onClick={() => handleQuickLogin('dev1@freelance-os.local', 'dev123', 'Dev — Lucas Moreau', '/developper/dashboard')}
                    disabled={loading}
                    className="btn-glass w-full flex items-center justify-center gap-2 text-[13px] disabled:opacity-50"
                    style={{ borderColor: 'rgba(99,179,237,0.25)', color: 'rgba(59,130,246,0.9)' }}
                  >
                    <MaterialIcon name="code" size={14} />
                    Dev 1 — Lucas Moreau
                  </button>
                  <button
                    onClick={() => handleQuickLogin('dev2@freelance-os.local', 'dev123', 'Dev — Emma Roux', '/developper/dashboard')}
                    disabled={loading}
                    className="btn-glass w-full flex items-center justify-center gap-2 text-[13px] disabled:opacity-50"
                    style={{ borderColor: 'rgba(142,47,189,0.25)', color: 'rgba(139,92,246,0.9)' }}
                  >
                    <MaterialIcon name="code" size={14} />
                    Dev 2 — Emma Roux
                  </button>
                  <button
                    onClick={() => handleQuickLogin('sophie@techcorp.example.com', 'password123', 'Client — Sophie Martin', '/portal')}
                    disabled={loading}
                    className="btn-glass w-full flex items-center justify-center gap-2 text-[13px] disabled:opacity-50"
                    style={{ borderColor: 'rgba(52,211,153,0.25)', color: 'rgba(16,185,129,0.9)' }}
                  >
                    <MaterialIcon name="person" size={14} />
                    Client — Sophie Martin
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
