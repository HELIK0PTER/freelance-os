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
  Lightbulb,
  ChevronDown,
  ArrowRightLeft,
  UserCircle,
  Settings,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { AuthButton } from '@/components/admin/AuthButton'

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/developper/dashboard' },
  {
    label: 'CRM',
    icon: Users,
    href: '/developper/crm',
    subItems: [
      { label: 'Vue d\'ensemble', href: '/developper/crm' },
      { label: 'Recherche', href: '/developper/crm/prospection/recherche' },
      { label: 'Prospection', href: '/developper/crm/prospection' },
      { label: 'Entreprises', href: '/developper/crm/entreprises' },
      { label: 'Clients', href: '/developper/crm/clients' },
      { label: 'Contacts', href: '/developper/crm/contacts' },
    ]
  },
  {
    label: 'Projets',
    icon: FolderKanban,
    href: '/developper/projects',
    subItems: [
      { label: 'Vue d\'ensemble', href: '/developper/projects' },
      { label: 'Idées & R&D', href: '/developper/projects/idees' },
      { label: 'Actifs', href: '/developper/projects/actifs' },
      { label: 'Archives', href: '/developper/projects/archives' },
    ]
  },
  { label: 'Tickets', icon: Ticket, href: '/developper/tickets' },
  { label: 'Tâches', icon: CheckSquare, href: '/developper/tasks' },
  { label: 'Finances', icon: Wallet, href: '/developper/finances' },
  {
    label: 'Marketplace',
    icon: ArrowRightLeft,
    href: '/developper/marketplace',
    subItems: [
      { label: 'Vue d\'ensemble', href: '/developper/marketplace' },
      { label: 'Offres & Cessions', href: '/developper/marketplace/offres' },
      { label: 'Profils Devs', href: '/developper/marketplace/profils' },
    ]
  },
  { label: 'Side Projects', icon: Lightbulb, href: '/developper/side-projects' },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const [optimisticActive, setOptimisticActive] = useState<string | null>(null)

  // Reset optimistic state when pathname officially changes
  useEffect(() => {
    setOptimisticActive(null)
  }, [pathname])

  return (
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
          const isSubItemActive = subItems?.some(sub => pathname === sub.href.split('?')[0])
          const isRouteActive = pathname === href || pathname.startsWith(href + '/') || isSubItemActive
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

      {/* Profil & Paramètres */}
      <div className="flex flex-col gap-1 mb-2">
        {[
          { label: 'Mon profil', icon: UserCircle, href: '/developper/profile' },
          { label: 'Paramètres', icon: Settings, href: '/developper/settings' },
        ].map(({ label, icon: Icon, href }) => {
          const isActive = pathname === href
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOptimisticActive(href)}
              className={`nav-item glass-wet ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} strokeWidth={1.8} />
              {label}
            </Link>
          )
        })}
      </div>

      {/* User Menu / Auth */}
      <div className="px-1 mb-2">
        <AuthButton />
      </div>
    </aside>
  )
}
