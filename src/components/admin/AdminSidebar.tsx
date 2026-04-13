'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { motion, AnimatePresence } from 'framer-motion'
import { AuthButton } from '@/components/admin/AuthButton'

const navItems = [
  { label: 'Dashboard', icon: 'dashboard', href: '/developper/dashboard' },
  {
    label: 'CRM',
    icon: 'group',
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
    icon: 'view_kanban',
    href: '/developper/projects',
    subItems: [
      { label: 'Vue d\'ensemble', href: '/developper/projects' },
      { label: 'Idées & R&D', href: '/developper/projects/idees' },
      { label: 'Actifs', href: '/developper/projects/actifs' },
      { label: 'Archives', href: '/developper/projects/archives' },
    ]
  },
  { label: 'Tickets', icon: 'confirmation_number', href: '/developper/tickets' },
  { label: 'Tâches', icon: 'check_box', href: '/developper/tasks' },
  { label: 'Finances', icon: 'account_balance_wallet', href: '/developper/finances' },
  {
    label: 'Marketplace',
    icon: 'swap_horiz',
    href: '/developper/marketplace',
    subItems: [
      { label: 'Vue d\'ensemble', href: '/developper/marketplace' },
      { label: 'Offres & Cessions', href: '/developper/marketplace/offres' },
      { label: 'Profils Devs', href: '/developper/marketplace/profils' },
    ]
  },
  { label: 'Side Projects', icon: 'lightbulb', href: '/developper/side-projects' },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const [optimisticActive, setOptimisticActive] = useState<string | null>(null)

  // Reset optimistic state when pathname officially changes
  useEffect(() => {
    setOptimisticActive(null)
  }, [pathname])

  return (
    <aside className="bg-white/40 backdrop-blur-lg w-[240px] flex-shrink-0 flex flex-col p-4 border-r border-white/20 shadow-sidebar">
      {/* Logo */}
      <div className="flex items-center gap-3 px-2 mb-8">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-lg">
          F
        </div>
        <div>
          <span className="font-brand text-[15px] font-bold tracking-tight text-[var(--text-primary)] leading-tight block">
            Freelance OS
          </span>
          <span className="text-[10px] uppercase tracking-widest text-[var(--text-secondary)] font-semibold">
            Espace Admin
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map((item) => {
          const { label, icon, href, subItems } = item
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
                  <MaterialIcon name={icon} size={18} />
                  {label}
                </div>
                {subItems && (
                  <motion.div
                    animate={{ rotate: isActive ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="ml-auto"
                  >
                    <MaterialIcon name="expand_more" size={14} className="opacity-50" />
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
                          className={`text-sm py-1.5 px-3 rounded-md transition-all duration-200 block ${
                            isSubActive
                              ? 'text-[var(--md3-primary-container)] bg-[rgba(0,122,255,0.06)] font-medium'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/30'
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
          { label: 'Mon profil', icon: 'account_circle', href: '/developper/profile' },
          { label: 'Paramètres', icon: 'settings', href: '/developper/settings' },
        ].map(({ label, icon, href }) => {
          const isActive = pathname === href
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOptimisticActive(href)}
              className={`nav-item glass-wet ${isActive ? 'active' : ''}`}
            >
              <MaterialIcon name={icon} size={18} />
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
