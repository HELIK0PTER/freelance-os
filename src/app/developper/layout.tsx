'use client'

import { AmbientBackground } from '@/components/ui/AmbientBackground'
import { AdminSidebar } from '@/components/admin/AdminSidebar'
import { useGlassTracking } from '@/hooks/use-glass-tracking'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  useGlassTracking()

  return (
    <div className="flex h-screen overflow-hidden">
      <AmbientBackground />
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  )
}
