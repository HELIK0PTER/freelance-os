import Link from 'next/link'
import { PortalAuthButton } from '@/components/portal/PortalAuthButton'

export function PortalHeader() {
  return (
    <header className="glass-strong sticky top-0 z-50 border-b border-[var(--glass-border)]">
      <div className="max-w-[720px] mx-auto px-4 py-3 flex items-center justify-between">
        <Link
          href="/portal"
          className="font-display text-[16px] font-semibold tracking-tight text-[var(--text-primary)] hover:opacity-80 transition-opacity"
        >
          Freelance OS
        </Link>
        <PortalAuthButton />
      </div>
    </header>
  )
}
