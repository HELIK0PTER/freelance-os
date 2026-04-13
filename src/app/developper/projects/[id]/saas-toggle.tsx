'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toggleSaasAction } from '@/lib/actions/projects'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

interface SaasToggleProps {
  projectId: string
  isSaas: boolean
}

export function SaasToggle({ projectId, isSaas }: SaasToggleProps) {
  const [loading, setLoading] = useState(false)
  const [current, setCurrent] = useState(isSaas)
  const router = useRouter()

  async function handleToggle() {
    setLoading(true)
    const next = !current
    setCurrent(next)
    await toggleSaasAction(projectId, next)
    setLoading(false)
    router.refresh()
  }

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
        current
          ? 'bg-[rgba(0,122,255,0.12)] border border-[rgba(0,122,255,0.25)] text-[rgba(0,122,255,0.9)] hover:bg-[rgba(0,122,255,0.18)]'
          : 'btn-glass text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
      }`}
      title={current ? 'Désactiver le mode SaaS (quota 5 tickets)' : 'Activer le mode SaaS (quota 5 tickets)'}
    >
      {loading ? (
        <MaterialIcon name="progress_activity" size={12} className="animate-spin" />
      ) : (
        <MaterialIcon name="bolt" size={12} />
      )}
      {current ? 'SaaS actif' : 'SaaS désactivé'}
    </button>
  )
}
