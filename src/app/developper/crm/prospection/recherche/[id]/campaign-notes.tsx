'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { updateCampaignAction } from '@/lib/actions/campaigns'

interface CampaignNotesProps {
  campaignId: string
  initialNotes: string | null
  initialSuccessMethod: string | null
  showSuccessMethod: boolean
}

export function CampaignNotes({
  campaignId,
  initialNotes,
  initialSuccessMethod,
  showSuccessMethod,
}: CampaignNotesProps) {
  const [notes, setNotes] = useState(initialNotes ?? '')
  const [successMethod, setSuccessMethod] = useState(initialSuccessMethod ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const router = useRouter()

  async function handleSaveNotes() {
    setSaving(true)
    const formData = new FormData()
    formData.set('notes', notes)
    await updateCampaignAction(campaignId, formData)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    router.refresh()
  }

  async function handleSaveSuccessMethod() {
    setSaving(true)
    const formData = new FormData()
    formData.set('success_method', successMethod)
    await updateCampaignAction(campaignId, formData)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    router.refresh()
  }

  return (
    <div className="space-y-5">
      {/* Notes libres */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="heading-section">Notes</h2>
          <button
            onClick={handleSaveNotes}
            disabled={saving}
            className="btn-glass text-xs py-1.5 px-3 flex items-center gap-1.5"
          >
            <MaterialIcon name="save" size={12} />
            {saved ? 'Sauvegardé' : saving ? 'Enregistrement...' : 'Sauvegarder'}
          </button>
        </div>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="glass-input w-full min-h-[100px] text-sm"
          placeholder="Notes libres sur cette recherche..."
        />
      </div>

      {/* Méthode gagnante */}
      {showSuccessMethod && (
        <div
          className="glass-card p-5"
          style={{ background: 'rgba(251,191,36,0.04)', border: '1px solid rgba(251,191,36,0.12)' }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <MaterialIcon name="emoji_events" size={14} className="text-amber-400" />
              <h2 className="heading-section">Méthode gagnante</h2>
            </div>
            <button
              onClick={handleSaveSuccessMethod}
              disabled={saving}
              className="btn-glass text-xs py-1.5 px-3 flex items-center gap-1.5"
            >
              <MaterialIcon name="save" size={12} />
              {saved ? 'Sauvegardé' : 'Sauvegarder'}
            </button>
          </div>
          <p className="text-[10px] text-[var(--text-tertiary)] mb-2">
            Décrivez ce qui a fonctionné. Cette méthode sera mise en avant sur la page Recherche.
          </p>
          <textarea
            value={successMethod}
            onChange={(e) => setSuccessMethod(e.target.value)}
            className="glass-input w-full min-h-[80px] text-sm"
            placeholder="Ex: Emails personnalisés avec mention du site client, envoyés le mardi matin..."
          />
        </div>
      )}
    </div>
  )
}
