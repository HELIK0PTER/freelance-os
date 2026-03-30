'use client'

import { AmbientBackground } from '@/components/ui/AmbientBackground'
import { PortalHeader } from '@/components/portal/PortalHeader'
import { useGlassTracking } from '@/hooks/use-glass-tracking'

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  useGlassTracking()

  return (
    <div className="min-h-screen">
      <AmbientBackground />
      <PortalHeader />
      <main className="max-w-[720px] mx-auto px-4 py-8">{children}</main>
    </div>
  )
}
