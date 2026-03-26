'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AmbientBackground } from '@/components/ui/AmbientBackground'

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Mouse tracking for wet glass effect
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      document.querySelectorAll<HTMLElement>('.glass-wet').forEach((el) => {
        const rect = el.getBoundingClientRect()
        el.style.setProperty(
          '--mouse-x',
          `${((e.clientX - rect.left) / rect.width) * 100}%`
        )
        el.style.setProperty(
          '--mouse-y',
          `${((e.clientY - rect.top) / rect.height) * 100}%`
        )
      })
    }
    window.addEventListener('mousemove', handler)
    return () => window.removeEventListener('mousemove', handler)
  }, [])

  return (
    <div className="min-h-screen">
      <AmbientBackground />

      {/* Top navbar */}
      <header className="glass-strong sticky top-0 z-50 border-b border-[var(--glass-border)]">
        <div className="max-w-[720px] mx-auto px-4 py-3 flex items-center justify-between">
          <Link
            href="/portal"
            className="font-display text-[16px] font-semibold tracking-tight text-[var(--text-primary)] hover:opacity-80 transition-opacity"
          >
            Freelance OS
          </Link>
          <div className="badge-glass bg-[var(--glass-bg)] border border-[var(--glass-border)] text-[var(--text-secondary)]">
            Portail Client
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-[720px] mx-auto px-4 py-8">{children}</main>
    </div>
  )
}
