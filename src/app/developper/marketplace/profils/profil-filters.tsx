'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { motion, AnimatePresence } from 'framer-motion'

interface DevProfile {
  id: string
  full_name: string | null
  email: string | null
  avatar_url: string | null
  role: string
  roleLabel: string
  roleColor: string
  roleBgColor: string
  collabCount: number
  offerCount: number
  applicationCount: number
  avgCommission: number | null
  skills: string[]
  memberSince: string
}

const TABS = [
  { key: 'all', label: 'Tous', icon: 'layers' },
  { key: 'admin', label: 'Admin', icon: 'shield' },
  { key: 'dev', label: 'Développeurs', icon: 'view_kanban' },
] as const

type SortKey = 'name' | 'recent' | 'active'

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'name', label: 'Nom A-Z' },
  { key: 'recent', label: 'Plus récent' },
  { key: 'active', label: 'Plus actif' },
]

function formatDate(d: string) {
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(d))
}

function Avatar({ name, url }: { name: string | null; url: string | null }) {
  if (url) {
    return <img src={url} alt={name ?? ''} className="w-11 h-11 rounded-full object-cover border border-[var(--glass-border)]" />
  }
  const initials = name ? name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() : '?'
  return (
    <div className="w-11 h-11 rounded-full glass flex items-center justify-center text-sm font-semibold text-[var(--text-primary)]">
      {initials}
    </div>
  )
}

export function ProfilFilters({ devs }: { devs: DevProfile[] }) {
  const [activeTab, setActiveTab] = useState<string>('all')
  const [sort, setSort] = useState<SortKey>('active')
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    let result = devs

    // Filter by role tab
    if (activeTab !== 'all') {
      result = result.filter((d) => d.role === activeTab)
    }

    // Filter by search
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(
        (d) =>
          d.full_name?.toLowerCase().includes(q) ||
          d.email?.toLowerCase().includes(q) ||
          d.skills.some((s) => s.toLowerCase().includes(q))
      )
    }

    // Sort
    result = [...result].sort((a, b) => {
      if (sort === 'name') {
        return (a.full_name ?? '').localeCompare(b.full_name ?? '', 'fr')
      }
      if (sort === 'recent') {
        return new Date(b.memberSince).getTime() - new Date(a.memberSince).getTime()
      }
      // active = most collaborations + offers
      return (b.collabCount + b.offerCount) - (a.collabCount + a.offerCount)
    })

    return result
  }, [devs, activeTab, sort, search])

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        {/* Tabs */}
        <div className="flex items-center gap-1 glass rounded-xl p-1">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? 'glass-strong text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--glass-bg-hover)]'
                }`}
              >
                <MaterialIcon name={tab.icon} size={12} />
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Sort */}
        <div className="flex items-center gap-1.5 glass rounded-xl px-3 py-1.5">
          <MaterialIcon name="swap_vert" size={11} className="text-[var(--text-tertiary)]" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="bg-transparent text-xs text-[var(--text-secondary)] focus:outline-none cursor-pointer"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-[260px]">
          <MaterialIcon name="search" size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="glass-input pl-8 text-xs h-[34px]"
            placeholder="Rechercher par nom, skill..."
          />
        </div>
      </div>

      <p className="text-[11px] text-[var(--text-tertiary)]">
        {filtered.length} profil{filtered.length > 1 ? 's' : ''} trouvé{filtered.length > 1 ? 's' : ''}
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center">
          <p className="text-sm text-[var(--text-tertiary)]">
            Aucun profil ne correspond à vos critères.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((dev) => (
              <motion.div
                key={dev.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <Link
                  href={`/developper/marketplace/profils/${dev.id}`}
                  className="glass-card glass-wet p-5 flex flex-col gap-4 h-full group"
                >
                  {/* Header */}
                  <div className="flex items-center gap-3">
                    <Avatar name={dev.full_name} url={dev.avatar_url} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-[var(--text-primary)] truncate group-hover:text-[rgba(99,179,237,0.9)] transition-colors">
                          {dev.full_name ?? 'Sans nom'}
                        </span>
                        <span
                          className="badge-glass text-[10px] flex-shrink-0 flex items-center gap-1 border"
                          style={{ background: dev.roleBgColor, borderColor: `${dev.roleColor}20`, color: dev.roleColor }}
                        >
                          <MaterialIcon name="shield" size={9} />
                          {dev.roleLabel}
                        </span>
                      </div>
                      {dev.email && (
                        <p className="text-[11px] text-[var(--text-tertiary)] truncate">{dev.email}</p>
                      )}
                    </div>
                    <MaterialIcon name="chevron_right" size={14} className="text-[var(--text-tertiary)] group-hover:text-[var(--text-secondary)] transition-colors flex-shrink-0" />
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-4 text-[11px] text-[var(--text-secondary)]">
                    <span className="flex items-center gap-1.5">
                      <MaterialIcon name="view_kanban" size={11} />
                      {dev.collabCount} collab{dev.collabCount > 1 ? 's' : ''}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MaterialIcon name="layers" size={11} />
                      {dev.offerCount} offre{dev.offerCount > 1 ? 's' : ''}
                    </span>
                    {dev.avgCommission !== null && dev.avgCommission > 0 && (
                      <span className="flex items-center gap-1.5 text-[rgba(255,159,10,0.8)]">
                        <MaterialIcon name="percent" size={11} />
                        {dev.avgCommission.toFixed(0)}%
                      </span>
                    )}
                  </div>

                  {/* Skills */}
                  {dev.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {dev.skills.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="badge-glass bg-[var(--accent-blue)] border border-[rgba(99,179,237,0.12)] text-[rgba(99,179,237,0.8)] text-[10px]"
                        >
                          {skill}
                        </span>
                      ))}
                      {dev.skills.length > 4 && (
                        <span className="badge-glass text-[10px] text-[var(--text-tertiary)]">
                          +{dev.skills.length - 4}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between mt-auto pt-2 border-t border-[rgba(0,0,0,0.04)] text-[10px] text-[var(--text-tertiary)]">
                    <span className="flex items-center gap-1">
                      <MaterialIcon name="calendar_today" size={10} />
                      Membre depuis {formatDate(dev.memberSince)}
                    </span>
                  </div>

                  {/* Portfolio warning */}
                  {dev.collabCount === 0 && (
                    <div className="glass rounded-lg px-3 py-2 border border-[rgba(255,159,10,0.15)] bg-[var(--accent-amber)]">
                      <p className="text-[10px] text-[rgba(255,159,10,0.8)]">
                        Portfolio à valider avant cession
                      </p>
                    </div>
                  )}
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
