'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { updateProspectStatusAction } from '@/lib/actions/prospects'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

interface ConvertButtonProps {
  prospectId: string
  prospectName: string
}

export function ConvertButton({ prospectId, prospectName }: ConvertButtonProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleConvert() {
    if (!confirm(`Convertir "${prospectName}" en client ?`)) return
    setLoading(true)
    await updateProspectStatusAction(prospectId, 'Gagné')
    setLoading(false)
    router.refresh()
  }

  return (
    <button
      onClick={handleConvert}
      disabled={loading}
      className="mt-2 w-full btn-glass text-[11px] py-1.5 flex items-center justify-center gap-1.5 text-[rgba(52,211,153,0.9)] border border-[rgba(52,211,153,0.2)] hover:bg-[rgba(52,211,153,0.08)]"
    >
      {loading ? (
        <MaterialIcon name="progress_activity" size={11} className="animate-spin" />
      ) : (
        <MaterialIcon name="person_add" size={11} />
      )}
      Créer fiche client
    </button>
  )
}
