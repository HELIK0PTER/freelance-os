'use client'

import { useState, useTransition } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { useRouter } from 'next/navigation'
import type { DuplicateCandidate } from '@/lib/actions/clients'
import { mergeClientsAction, ignoreDuplicateAction } from '@/lib/actions/clients'

interface DuplicateBannerProps {
  duplicates: DuplicateCandidate[]
}

export function DuplicateBanner({ duplicates: initialDuplicates }: DuplicateBannerProps) {
  const [duplicates, setDuplicates] = useState(initialDuplicates)
  const [isExpanded, setIsExpanded] = useState(false)
  const [mergingPair, setMergingPair] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  if (duplicates.length === 0) return null

  const pairKey = (d: DuplicateCandidate) => `${d.clientA.id}|${d.clientB.id}`

  async function handleIgnore(d: DuplicateCandidate) {
    startTransition(async () => {
      const result = await ignoreDuplicateAction(d.clientA.id, d.clientB.id)
      if (result.success) {
        setDuplicates((prev) => prev.filter((p) => pairKey(p) !== pairKey(d)))
      }
    })
  }

  async function handleMerge(d: DuplicateCandidate, keepId: string) {
    const sourceId = keepId === d.clientA.id ? d.clientB.id : d.clientA.id
    startTransition(async () => {
      const result = await mergeClientsAction(sourceId, keepId)
      if (result.success) {
        setDuplicates((prev) => prev.filter((p) => pairKey(p) !== pairKey(d)))
        router.refresh()
      }
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="rounded-xl border border-[rgba(255,159,10,0.2)] bg-[rgba(255,159,10,0.06)] backdrop-blur-md overflow-hidden"
    >
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-[rgba(255,159,10,0.04)] transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-[rgba(255,159,10,0.12)]">
            <MaterialIcon name="warning" size={16} className="text-[rgba(255,159,10,0.85)]" />
          </div>
          <span className="text-sm font-medium text-[var(--text-primary)]">
            {duplicates.length} doublon{duplicates.length > 1 ? 's' : ''} potentiel{duplicates.length > 1 ? 's' : ''} détecté{duplicates.length > 1 ? 's' : ''}
          </span>
        </div>
        {isExpanded ? (
          <MaterialIcon name="expand_less" size={16} className="text-[var(--text-secondary)]" />
        ) : (
          <MaterialIcon name="expand_more" size={16} className="text-[var(--text-secondary)]" />
        )}
      </button>

      {/* Expandable list */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-4 space-y-2">
              <AnimatePresence mode="popLayout">
                {duplicates.map((d) => (
                  <motion.div
                    key={pairKey(d)}
                    layout
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                    className="glass-card p-4"
                  >
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      {/* Pair info */}
                      <div className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
                          <span className="whitespace-nowrap">{d.clientA.name}</span>
                          <span className="text-[var(--text-tertiary)]">&amp;</span>
                          <span className="whitespace-nowrap">{d.clientB.name}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {d.reasons.map((r) => (
                            <span
                              key={r}
                              className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[rgba(255,159,10,0.1)] text-[rgba(255,159,10,0.85)] border border-[rgba(255,159,10,0.15)]"
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {mergingPair === pairKey(d) ? (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] text-[var(--text-secondary)] mr-1">Garder :</span>
                            <button
                              onClick={() => handleMerge(d, d.clientA.id)}
                              disabled={isPending}
                              className="btn-glass text-[11px] px-2.5 py-1.5 flex items-center gap-1 hover:bg-[rgba(52,211,153,0.1)] hover:border-[rgba(52,211,153,0.3)] transition-all"
                            >
                              {isPending ? <MaterialIcon name="progress_activity" size={12} className="animate-spin" /> : <MaterialIcon name="check" size={12} />}
                              {d.clientA.name}
                            </button>
                            <button
                              onClick={() => handleMerge(d, d.clientB.id)}
                              disabled={isPending}
                              className="btn-glass text-[11px] px-2.5 py-1.5 flex items-center gap-1 hover:bg-[rgba(52,211,153,0.1)] hover:border-[rgba(52,211,153,0.3)] transition-all"
                            >
                              {isPending ? <MaterialIcon name="progress_activity" size={12} className="animate-spin" /> : <MaterialIcon name="check" size={12} />}
                              {d.clientB.name}
                            </button>
                            <button
                              onClick={() => setMergingPair(null)}
                              className="p-1 rounded-full hover:bg-[var(--glass-bg-hover)] text-[var(--text-tertiary)]"
                            >
                              <MaterialIcon name="close" size={12} />
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => setMergingPair(pairKey(d))}
                              className="btn-glass text-[11px] px-2.5 py-1.5 flex items-center gap-1.5 hover:bg-[rgba(99,179,237,0.1)] hover:border-[rgba(99,179,237,0.3)] transition-all"
                            >
                              <MaterialIcon name="merge" size={12} />
                              Fusionner
                            </button>
                            <button
                              onClick={() => handleIgnore(d)}
                              disabled={isPending}
                              className="btn-glass text-[11px] px-2.5 py-1.5 flex items-center gap-1.5 hover:bg-[rgba(168,56,54,0.08)] hover:border-[rgba(168,56,54,0.3)] transition-all text-[var(--text-secondary)]"
                            >
                              <MaterialIcon name="close" size={12} />
                              Ignorer
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
