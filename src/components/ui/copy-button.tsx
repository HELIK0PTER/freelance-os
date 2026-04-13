'use client'

import { useState, useCallback } from 'react'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

interface CopyButtonProps {
  value: string
  className?: string
  size?: number
}

export function CopyButton({ value, className = '', size = 13 }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      e.preventDefault()
      navigator.clipboard.writeText(value).then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      })
    },
    [value],
  )

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copied ? 'Copié !' : 'Copier'}
      className={`inline-flex items-center justify-center rounded-md p-1 transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] ${
        copied
          ? 'text-[rgba(52,211,153,0.9)]'
          : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:bg-[var(--glass-bg-hover)]'
      } ${className}`}
    >
      {copied ? <MaterialIcon name="check" size={size} /> : <MaterialIcon name="content_copy" size={size} />}
    </button>
  )
}
