'use client'

import { useState } from 'react'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { updateApplicationStatusAction } from '@/lib/actions/marketplace'
import { useRouter } from 'next/navigation'

interface Application {
  id: string
  message: string | null
  status: string
  created_at: string
  profiles: {
    id: string
    full_name: string | null
    email: string | null
    avatar_url: string | null
  } | null
}

const STATUS_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  'En attente': { bg: 'var(--accent-amber)', text: 'rgba(255,159,10,0.9)', label: 'En attente' },
  'Accept\u00e9e': { bg: 'var(--accent-teal)', text: 'rgba(48,209,88,0.9)', label: 'Accept\u00e9e' },
  'Refus\u00e9e': { bg: 'rgba(248,113,113,0.1)', text: 'rgba(248,113,113,0.9)', label: 'Refus\u00e9e' },
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(d))
}

function Avatar({ name, url }: { name: string | null; url: string | null }) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={name ?? ''} className="w-9 h-9 rounded-full object-cover border border-[var(--glass-border)]" />
  }
  const initials = name ? name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() : '?'
  return (
    <div className="w-9 h-9 rounded-full glass flex items-center justify-center text-xs font-semibold text-[var(--text-primary)]">
      {initials}
    </div>
  )
}

export function ApplicationCard({ application, isOwner }: { application: Application; isOwner: boolean }) {
  const [loading, setLoading] = useState<string | null>(null)
  const router = useRouter()
  const style = STATUS_STYLE[application.status] ?? STATUS_STYLE['En attente']

  async function handleAction(status: 'Accept\u00e9e' | 'Refus\u00e9e') {
    setLoading(status)
    await updateApplicationStatusAction(application.id, status)
    setLoading(null)
    router.refresh()
  }

  return (
    <div className="glass rounded-xl p-4 space-y-3">
      <div className="flex items-center gap-3">
        <Avatar name={application.profiles?.full_name ?? null} url={application.profiles?.avatar_url ?? null} />
        <div className="flex-1 min-w-0">
          <span className="text-sm font-medium text-[var(--text-primary)] block truncate">
            {application.profiles?.full_name ?? 'Sans nom'}
          </span>
          <span className="text-[11px] text-[var(--text-tertiary)] block truncate">
            {application.profiles?.email ?? '\u2014'}
          </span>
        </div>
        <span
          className="badge-glass text-[10px] border flex-shrink-0"
          style={{ background: style.bg, borderColor: `${style.text}20`, color: style.text }}
        >
          {style.label}
        </span>
      </div>

      {application.message && (
        <div className="glass rounded-lg p-3">
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
            {application.message}
          </p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <span className="text-[10px] text-[var(--text-tertiary)] flex items-center gap-1">
          <MaterialIcon name="schedule" size={10} />
          {formatDate(application.created_at)}
        </span>

        {isOwner && application.status === 'En attente' && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleAction('Refus\u00e9e')}
              disabled={loading !== null}
              className="btn-glass text-xs flex items-center gap-1 px-3 py-1.5 text-[rgba(248,113,113,0.9)] disabled:opacity-50"
            >
              <MaterialIcon name="close" size={12} />
              Refuser
            </button>
            <button
              onClick={() => handleAction('Accept\u00e9e')}
              disabled={loading !== null}
              className="btn-glass btn-primary text-xs flex items-center gap-1 px-3 py-1.5 disabled:opacity-50"
            >
              <MaterialIcon name="check" size={12} />
              {loading === 'Accept\u00e9e' ? 'Acceptation...' : 'Accepter'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
