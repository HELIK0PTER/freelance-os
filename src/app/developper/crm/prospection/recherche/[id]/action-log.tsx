'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { createCampaignActionEntry, deleteCampaignActionEntry } from '@/lib/actions/campaign-actions'
import { ACTION_TYPES } from './constants'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type ActionEntry = {
  id: string
  content: string
  action_type: string
  created_at: string
}

const TYPE_ICONS: Record<string, React.ReactNode> = {
  note:    <MaterialIcon name="chat" size={12} />,
  appel:   <MaterialIcon name="phone" size={12} />,
  email:   <MaterialIcon name="mail" size={12} />,
  relance: <MaterialIcon name="refresh" size={12} />,
  rdv:     <MaterialIcon name="calendar_today" size={12} />,
  autre:   <MaterialIcon name="bolt" size={12} />,
}

const TYPE_COLORS: Record<string, string> = {
  note:    'rgba(99,179,237,0.15)',
  appel:   'rgba(175,82,222,0.15)',
  email:   'rgba(52,211,153,0.15)',
  relance: 'rgba(251,191,36,0.15)',
  rdv:     'rgba(248,113,113,0.15)',
  autre:   'rgba(255,255,255,0.10)',
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

interface ActionLogProps {
  campaignId: string
  actions: ActionEntry[]
}

export function ActionLog({ campaignId, actions }: ActionLogProps) {
  const [content, setContent] = useState('')
  const [actionType, setActionType] = useState('note')
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!content.trim()) return
    setSubmitting(true)

    const formData = new FormData()
    formData.set('campaign_id', campaignId)
    formData.set('content', content.trim())
    formData.set('action_type', actionType)

    await createCampaignActionEntry(formData)
    setContent('')
    setSubmitting(false)
    router.refresh()
  }

  async function handleDelete(id: string) {
    setDeletingId(id)
    await deleteCampaignActionEntry(id, campaignId)
    setDeletingId(null)
    router.refresh()
  }

  return (
    <div className="space-y-4">
      {/* Quick add form */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <Select value={actionType} onValueChange={setActionType}>
          <SelectTrigger className="glass-input h-9 w-[140px] text-left text-sm flex-shrink-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="glass-strong">
            {ACTION_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="glass-input flex-1 text-sm h-9"
          placeholder="Nouvelle action..."
        />
        <button
          type="submit"
          disabled={submitting || !content.trim()}
          className="btn-glass btn-primary h-9 px-3 flex-shrink-0"
        >
          <MaterialIcon name="add" size={14} />
        </button>
      </form>

      {/* Timeline */}
      {actions.length === 0 ? (
        <p className="text-[var(--text-tertiary)] text-sm text-center py-4">
          Aucune action enregistrée. Ajoutez votre première note ci-dessus.
        </p>
      ) : (
        <div className="relative pl-6">
          {/* Vertical line */}
          <div className="absolute left-2 top-2 bottom-2 w-px bg-[var(--glass-border)]" />

          <AnimatePresence initial={false}>
            {actions.map((action) => {
              const typeInfo = ACTION_TYPES.find((t) => t.value === action.action_type)
              return (
                <motion.div
                  key={action.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  className="relative mb-3 group"
                >
                  {/* Dot */}
                  <div
                    className="absolute -left-6 top-2.5 w-3 h-3 rounded-full border-2 border-[var(--bg-secondary)]"
                    style={{ background: TYPE_COLORS[action.action_type] ?? TYPE_COLORS.autre }}
                  />

                  <div className="glass rounded-xl p-3 flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="badge-glass text-[9px] flex items-center gap-1"
                          style={{ background: TYPE_COLORS[action.action_type] }}
                        >
                          {TYPE_ICONS[action.action_type]}
                          {typeInfo?.label ?? action.action_type}
                        </span>
                        <span className="text-[10px] text-[var(--text-tertiary)]">
                          {formatDate(action.created_at)}
                        </span>
                      </div>
                      <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                        {action.content}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(action.id)}
                      disabled={deletingId === action.id}
                      className="btn-glass p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity text-[var(--text-tertiary)] hover:text-[rgba(248,113,113,0.9)]"
                      title="Supprimer"
                    >
                      <MaterialIcon name="delete" size={12} />
                    </button>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
