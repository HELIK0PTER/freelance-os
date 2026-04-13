import Link from 'next/link'
import { PortalAuthButton } from '@/components/portal/PortalAuthButton'

export function PortalHeader() {
  return (
    <header className="bg-white/45 backdrop-blur-xl backdrop-saturate-150 sticky top-0 z-50 border-b border-white/20 shadow-header">
      <div className="max-w-[720px] mx-auto px-4 py-3 flex items-center justify-between">
        <Link
          href="/portal"
          className="font-brand text-[16px] font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent hover:opacity-80 transition-opacity"
        >
          Freelance OS
        </Link>
        <PortalAuthButton />
      </div>
    </header>
  )
}
