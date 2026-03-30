'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface NotificationPrefs {
  new_lead: boolean
  ticket_resolved: boolean
  project_ceded: boolean
}

interface NotificationsFormProps {
  initial: NotificationPrefs
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  id?: string
  label: string
  description: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-[rgba(0,0,0,0.04)] last:border-0">
      <div className="space-y-0.5 pr-4">
        <p className="text-[13px] font-medium text-[var(--text-primary)]">{label}</p>
        <p className="text-[11px] text-[var(--text-tertiary)]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className="relative flex-shrink-0 w-10 h-5.5 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-[rgba(99,179,237,0.5)]"
        style={{
          background: checked
            ? 'linear-gradient(135deg, rgba(99,179,237,0.85), rgba(167,139,250,0.85))'
            : 'rgba(0,0,0,0.10)',
          height: '22px',
          width: '40px',
        }}
      >
        <span
          className="absolute top-0.5 left-0.5 w-[18px] h-[18px] rounded-full bg-white shadow-sm transition-transform duration-200"
          style={{ transform: checked ? 'translateX(18px)' : 'translateX(0)' }}
        />
      </button>
    </div>
  )
}

export function NotificationsForm({ initial }: NotificationsFormProps) {
  const [prefs, setPrefs] = useState<NotificationPrefs>(initial)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const supabase = createClient()

  async function save(next: NotificationPrefs) {
    setPrefs(next)
    setSaving(true)
    setSaved(false)

    await supabase.auth.updateUser({
      data: { notification_prefs: next },
    })

    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function toggle(key: keyof NotificationPrefs) {
    save({ ...prefs, [key]: !prefs[key] })
  }

  return (
    <div className="space-y-0">
      <Toggle
        id="new_lead"
        label="Nouveau lead"
        description="Recevoir un email quand un nouveau prospect entre dans le CRM"
        checked={prefs.new_lead}
        onChange={() => toggle('new_lead')}
      />
      <Toggle
        id="ticket_resolved"
        label="Ticket résolu"
        description="Notifier le client par email quand son ticket passe à Terminé"
        checked={prefs.ticket_resolved}
        onChange={() => toggle('ticket_resolved')}
      />
      <Toggle
        id="project_ceded"
        label="Cession de projet"
        description="Envoyer un email au développeur cible lors d'une proposition de cession"
        checked={prefs.project_ceded}
        onChange={() => toggle('project_ceded')}
      />

      {(saving || saved) && (
        <p className="text-[11px] pt-2 text-[var(--text-tertiary)]">
          {saving ? 'Sauvegarde...' : '✓ Préférences enregistrées'}
        </p>
      )}
    </div>
  )
}
