'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { motion, AnimatePresence } from 'framer-motion'

type Offer = {
  id: string
  title: string
  description: string | null
  budget_range: string | null
  skills_needed: string[]
  offer_type: string
  duration_estimate: string | null
  remote_ok: boolean
  status: string | null
  created_at: string
  profiles: { id: string; full_name: string | null; email: string | null; avatar_url: string | null } | null
  projects: { id: string; name: string; status: string; budget: number | null } | null
  offer_applications: { id: string }[]
}

const TABS = [
  { key: 'all', label: 'Tout', icon: 'layers' },
  { key: 'recherche_partenaire', label: 'Partenaires', icon: 'handshake' },
  { key: 'projet_collaboratif', label: 'Projets collaboratifs', icon: 'view_kanban' },
  { key: 'cession', label: 'Cessions', icon: 'swap_horiz' },
] as const

const TYPE_CONFIG: Record<string, { label: string; color: string; bgColor: string }> = {
  recherche_partenaire: { label: 'Partenaire', color: 'rgba(167,139,250,0.9)', bgColor: 'var(--accent-purple)' },
  projet_collaboratif:  { label: 'Projet collab', color: 'rgba(48,209,88,0.9)', bgColor: 'var(--accent-teal)' },
  cession:              { label: 'Cession', color: 'rgba(255,159,10,0.9)', bgColor: 'var(--accent-amber)' },
}

const STATUS_CONFIG: Record<string, { icon: React.ReactNode }> = {
  Disponible: { icon: <MaterialIcon name="check_circle" size={11} className="text-emerald-500" /> },
  'En cours':  { icon: <MaterialIcon name="schedule" size={11} className="text-blue-400" /> },
  Clôturée:   { icon: <MaterialIcon name="cancel" size={11} className="text-gray-400" /> },
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short' }).format(new Date(d))
}

function Avatar({ name, url }: { name: string | null; url: string | null }) {
  if (url) {
    return <img src={url} alt={name ?? ''} className="w-7 h-7 rounded-full object-cover border border-[var(--glass-border)]" />
  }
  const initials = name ? name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() : '?'
  return (
    <div className="w-7 h-7 rounded-full glass flex items-center justify-center text-[10px] font-semibold text-[var(--text-primary)]">
      {initials}
    </div>
  )
}

export function OfferFilters({ offers }: { offers: Offer[] }) {
  const [activeTab, setActiveTab] = useState<string>('all')
  const [searchSkill, setSearchSkill] = useState('')

  const filtered = useMemo(() => {
    let result = offers
    if (activeTab !== 'all') {
      result = result.filter((o) => o.offer_type === activeTab)
    }
    if (searchSkill.trim()) {
      const q = searchSkill.toLowerCase()
      result = result.filter((o) =>
        o.skills_needed.some((s) => s.toLowerCase().includes(q)) ||
        o.title.toLowerCase().includes(q)
      )
    }
    return result
  }, [offers, activeTab, searchSkill])

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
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

        <div className="relative flex-1 max-w-[260px]">
          <MaterialIcon name="search" size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" />
          <input
            value={searchSkill}
            onChange={(e) => setSearchSkill(e.target.value)}
            className="glass-input pl-8 text-xs h-[34px]"
            placeholder="Rechercher par compétence..."
          />
        </div>
      </div>

      <p className="text-[11px] text-[var(--text-tertiary)]">
        {filtered.length} offre{filtered.length > 1 ? 's' : ''} trouvée{filtered.length > 1 ? 's' : ''}
      </p>

      {filtered.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center">
          <p className="text-sm text-[var(--text-tertiary)]">
            Aucune offre ne correspond à vos critères.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((offer) => {
              const typeConf = TYPE_CONFIG[offer.offer_type] ?? TYPE_CONFIG['cession']
              const statusConf = STATUS_CONFIG[offer.status ?? 'Disponible'] ?? STATUS_CONFIG['Disponible']
              const appCount = offer.offer_applications?.length ?? 0

              return (
                <motion.div
                  key={offer.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <Link
                    href={`/developper/marketplace/offres/${offer.id}`}
                    className="glass-card glass-wet p-5 flex flex-col gap-3 h-full group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="badge-glass text-[10px] flex items-center gap-1 border"
                        style={{
                          background: typeConf.bgColor,
                          borderColor: `${typeConf.color}20`,
                          color: typeConf.color,
                        }}
                      >
                        {typeConf.label}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {statusConf.icon}
                        <span className="text-[10px] text-[var(--text-tertiary)]">{offer.status}</span>
                      </div>
                    </div>

                    <h3 className="text-sm font-semibold text-[var(--text-primary)] leading-snug group-hover:text-[rgba(99,179,237,0.9)] transition-colors line-clamp-2">
                      {offer.title}
                    </h3>

                    {offer.description && (
                      <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                        {offer.description}
                      </p>
                    )}

                    {offer.skills_needed.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {offer.skills_needed.slice(0, 4).map((skill) => (
                          <span
                            key={skill}
                            className="badge-glass bg-[var(--accent-blue)] border border-[rgba(99,179,237,0.12)] text-[rgba(99,179,237,0.8)] text-[10px] flex items-center gap-0.5"
                          >
                            <MaterialIcon name="label" size={8} />
                            {skill}
                          </span>
                        ))}
                        {offer.skills_needed.length > 4 && (
                          <span className="badge-glass text-[10px] text-[var(--text-tertiary)]">
                            +{offer.skills_needed.length - 4}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-3 text-[11px] text-[var(--text-tertiary)] mt-auto pt-2 border-t border-[rgba(0,0,0,0.04)]">
                      {offer.budget_range && (
                        <span className="text-[rgba(48,209,88,0.8)]">{offer.budget_range}</span>
                      )}
                      {offer.duration_estimate && (
                        <span className="flex items-center gap-1">
                          <MaterialIcon name="schedule" size={10} />
                          {offer.duration_estimate}
                        </span>
                      )}
                      {offer.remote_ok && (
                        <span className="flex items-center gap-1">
                          <MaterialIcon name="wifi" size={10} />
                          Remote
                        </span>
                      )}
                      {appCount > 0 && (
                        <span className="flex items-center gap-1 text-[rgba(167,139,250,0.8)]">
                          <MaterialIcon name="chat" size={10} />
                          {appCount}
                        </span>
                      )}
                    </div>

                    {offer.profiles && (
                      <div className="flex items-center gap-2 pt-1">
                        <Avatar name={offer.profiles.full_name} url={offer.profiles.avatar_url} />
                        <span className="text-[11px] text-[var(--text-secondary)] truncate">
                          {offer.profiles.full_name ?? offer.profiles.email ?? 'Anonyme'}
                        </span>
                        <span className="text-[10px] text-[var(--text-tertiary)] ml-auto flex-shrink-0">
                          {formatDate(offer.created_at)}
                        </span>
                      </div>
                    )}
                  </Link>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
