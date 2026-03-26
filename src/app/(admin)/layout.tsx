'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  Ticket,
  CheckSquare,
  Wallet,
  TrendingUp,
  Lightbulb,
  ChevronDown,
} from 'lucide-react'
import { AmbientBackground } from '@/components/ui/AmbientBackground'
import { motion, AnimatePresence } from 'framer-motion'
import { AuthButton } from '@/components/admin/AuthButton'

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
  { 
    label: 'CRM', 
    icon: Users, 
    href: '/crm',
    subItems: [
      { label: 'Clients / Entreprises', href: '/crm/clients' },
      { label: 'Contacts / Annuaire', href: '/crm/contacts' }
    ]
  },
  { 
    label: 'Projets', 
    icon: FolderKanban, 
    href: '/projects',
    subItems: [
      { label: 'Tous', href: '/projects/all' },
      { label: 'Projets ~ Clients', href: '/projects/clients' },
      { label: 'Projets ~ Perso', href: '/projects/perso' }
    ]
  },
  { label: 'Tickets', icon: Ticket, href: '/tickets' },
  { label: 'Tâches', icon: CheckSquare, href: '/tasks' },
  { label: 'Finances', icon: Wallet, href: '/finances' },
  { label: 'Prospection', icon: TrendingUp, href: '/prospection' },
  { label: 'Side Projects', icon: Lightbulb, href: '/side-projects' },
]

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const [optimisticActive, setOptimisticActive] = useState<string | null>(null)

  // Reset optimistic state when pathname officially changes
  useEffect(() => {
    setOptimisticActive(null)
  }, [pathname])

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
    <div className="flex h-screen overflow-hidden">
      <AmbientBackground />

      {/* Sidebar */}
      <aside className="glass-strong w-[220px] flex-shrink-0 flex flex-col p-4 border-r border-[var(--glass-border)]">
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-2 mb-6">
          <div
            className="w-2 h-2 rounded-full bg-teal-400 animate-glow-pulse"
            style={{ boxShadow: '0 0 8px rgba(45, 212, 191, 0.5)' }}
          />
          <span className="font-display text-[16px] font-semibold tracking-tight text-[var(--text-primary)]">
            Freelance OS
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-1 flex-1">
          {navItems.map((item) => {
            const { label, icon: Icon, href, subItems } = item
            // Check if we are physically on the page or logically simulating it
            const isSubItemActive = subItems?.some(sub => pathname === sub.href.split('?')[0])
            const isRouteActive = pathname === href || pathname.startsWith(href + '/') || isSubItemActive
            
            // If the user just clicked this menu, it becomes optimistically active instantly.
            // If they clicked another menu, it turns off instantly.
            // If no optimistic state is pending, fallback to real route state.
            const isActive = optimisticActive ? optimisticActive === href : isRouteActive

            return (
              <div key={href} className="flex flex-col">
                <Link
                  href={href}
                  onClick={() => setOptimisticActive(href)}
                  className={`nav-item glass-wet flex justify-between items-center ${isActive ? 'active' : ''}`}
                >
                  <div className="flex items-center gap-2">
                    <Icon size={18} strokeWidth={1.8} />
                    {label}
                  </div>
                  {subItems && (
                    <motion.div
                      animate={{ rotate: isActive ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="ml-auto"
                    >
                      <ChevronDown size={14} className="opacity-50" />
                    </motion.div>
                  )}
                </Link>

                <AnimatePresence>
                  {subItems && isActive && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden flex flex-col pl-7 mt-1 gap-1"
                    >
                      {subItems.map((sub) => {
                        // Strict check to distinguish "/crm" and "/contacts" or queries
                        // Since "/crm" is also the main link, when user is precisely on it, we highlight
                        const isSubActive =
                          (pathname === sub.href) || 
                          (pathname === sub.href.split('?')[0] && sub.href.includes('?'))

                        return (
                          <Link
                            key={sub.label}
                            href={sub.href}
                            className={`text-sm py-1.5 px-3 rounded-md transition-colors block ${
                              isSubActive
                                ? 'text-[var(--text-primary)] bg-[rgba(255,255,255,0.06)] font-medium'
                                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[rgba(255,255,255,0.03)]'
                            }`}
                          >
                            {sub.label}
                          </Link>
                        )
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </nav>

        {/* Divider */}
        <div className="glass-divider my-3" />

        {/* User Menu / Auth */}
        <div className="px-1 mb-2 mt-auto">
          <AuthButton />
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  )
}
