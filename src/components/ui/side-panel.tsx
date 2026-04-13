'use client'

import { useEffect, ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

interface SidePanelProps {
  isOpen: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
  minWidth?: string
  error?: string | null
  formId?: string
  submitLabel?: string
  cancelLabel?: string
  loading?: boolean
}

export function SidePanel({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  minWidth = '400px',
  error,
  formId,
  submitLabel = 'Créer',
  cancelLabel = 'Annuler',
  loading = false,
}: SidePanelProps) {
  // Prevent scrolling on body when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  // Auto-generate footer when formId is provided and no custom footer
  const resolvedFooter = footer ?? (formId ? (
    <div className="flex justify-end gap-3">
      <button type="button" onClick={onClose} className="btn-glass">
        {cancelLabel}
      </button>
      <button
        type="submit"
        form={formId}
        disabled={loading}
        className="btn-glass btn-primary disabled:opacity-50"
      >
        {loading ? 'Envoi...' : submitLabel}
      </button>
    </div>
  ) : undefined)

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            aria-hidden="true"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-1/3 z-50 bg-[var(--bg-secondary)] flex flex-col border-l border-[var(--glass-border)]"
            style={{
              minWidth,
              boxShadow: '-8px 0 40px rgba(31, 38, 135, 0.10)',
            }}
            role="dialog"
            aria-modal="true"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-md">
              <div>
                <h2 className="heading-section m-0">{title}</h2>
                {subtitle && (
                  <p className="text-sm text-[var(--text-secondary)] mt-0.5">{subtitle}</p>
                )}
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-[var(--glass-bg-hover)] transition-colors text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                aria-label="Fermer"
              >
                <MaterialIcon name="close" size={20} />
              </button>
            </div>

            {/* Content (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-6">
              {error && (
                <div className="mb-4 p-3 rounded-lg bg-[rgba(168,56,54,0.08)] border border-[rgba(168,56,54,0.15)] text-[#a83836] text-sm">
                  {error}
                </div>
              )}
              {children}
            </div>

            {/* Footer (Sticky) */}
            {resolvedFooter && (
              <div className="px-6 py-4 border-t border-[var(--glass-border)] bg-[var(--glass-bg)] backdrop-blur-md">
                {resolvedFooter}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
