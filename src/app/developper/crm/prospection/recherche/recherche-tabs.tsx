"use client"

import { useState, useMemo } from 'react'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import Link from 'next/link'

const STATUS_DOT: Record<string, string> = {
  'Planifiée': 'bg-blue-400',
  'Active':    'bg-teal-400',
  'Terminée':  'bg-gray-400',
  'En pause':  'bg-amber-400',
}

const STATUS_OPTIONS = ['tous', 'Planifiée', 'Active', 'Terminée', 'En pause'] as const
const STATUS_LABELS: Record<string, string> = {
  tous: 'Tous',
  'Planifiée': 'Planifiée',
  'Active': 'Active',
  'Terminée': 'Terminée',
  'En pause': 'En pause',
}

const CATEGORY_META: Record<string, { label: string; color: string; description: string }> = {
  active:         { label: 'Pro-active',   color: 'rgba(248,113,113,0.08)', description: 'Prospection directe' },
  'semi-passive': { label: 'Semi-passive', color: 'rgba(251,191,36,0.08)',  description: 'Publications et contenu attractif' },
  passive:        { label: 'Passive',      color: 'rgba(99,179,237,0.08)',  description: 'Les gens viennent à vous' },
}

const CATEGORY_ORDER = ['active', 'semi-passive', 'passive'] as const
const CATEGORY_OPTIONS = ['tous', ...CATEGORY_ORDER] as const

function TypeIcon({ type }: { type: string | null }) {
  switch (type) {
    case 'cold-email':    return <MaterialIcon name="mail" size={16} className="text-blue-400" />
    case 'cold-call':     return <MaterialIcon name="phone" size={16} className="text-purple-400" />
    case 'linkedin':      return <MaterialIcon name="link" size={16} className="text-blue-500" />
    case 'malt':          return <MaterialIcon name="work" size={16} className="text-orange-400" />
    case 'reseau-social': return <MaterialIcon name="share" size={16} className="text-pink-400" />
    case 'evenement':     return <MaterialIcon name="calendar_today" size={16} className="text-teal-400" />
    case 'salon':         return <MaterialIcon name="group" size={16} className="text-indigo-400" />
    case 'referral':      return <MaterialIcon name="person_add" size={16} className="text-green-400" />
    case 'site-web':      return <MaterialIcon name="language" size={16} className="text-cyan-400" />
    default:              return <MaterialIcon name="bolt" size={16} className="text-amber-400" />
  }
}

function typeLabel(type: string | null) {
  const labels: Record<string, string> = {
    'cold-email': 'Cold Email', 'cold-call': 'Cold Call', 'linkedin': 'LinkedIn',
    'malt': 'Malt', 'reseau-social': 'Réseau Social', 'evenement': 'Événement',
    'salon': 'Salon', 'referral': 'Bouche-à-oreille', 'site-web': 'Site Web', 'other': 'Autre',
  }
  return labels[type ?? ''] ?? 'Autre'
}

type Recherche = {
  id: string
  name: string
  type: string | null
  status: string | null
  category: string | null
  wave_number: number | null
  target_count: number | null
  success_method: string | null
  prospects: { id: string; status: string | null }[] | null
}

const triggerBase = "rounded-lg px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-all cursor-pointer select-none hover:text-[var(--text-primary)] hover:bg-white/30"
const triggerActive = "bg-white/60 text-[var(--text-primary)] shadow-sm"

function FilterBar({
  label,
  options,
  value,
  onChange,
  counts,
}: {
  label: string
  options: readonly string[]
  value: string
  onChange: (v: string) => void
  counts: Record<string, number>
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-[52px] flex-shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)] text-right">
        {label}
      </span>
      <div className="glass rounded-xl p-1 h-auto flex items-center gap-1 bg-white/30 backdrop-blur-md border border-white/40">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`${triggerBase} ${value === opt ? triggerActive : ''}`}
          >
            {opt === 'tous' ? 'Tous' : (STATUS_LABELS[opt] ?? CATEGORY_META[opt]?.label ?? opt)}
            {' '}
            <span className="text-[var(--text-tertiary)]">({counts[opt] ?? 0})</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function CampaignCard({ recherche, bgColor }: { recherche: Recherche; bgColor: string }) {
  const prospects = recherche.prospects ?? []
  const prospectsCount = prospects.length
  const wonCount = prospects.filter((p) => p.status === 'Gagné').length
  const fillRate = recherche.target_count
    ? Math.round((prospectsCount / recherche.target_count) * 100)
    : null

  return (
    <Link
      href={`/developper/crm/prospection/recherche/${recherche.id}`}
      className="glass-card glass-wet p-5 flex items-center gap-5 block"
      style={{ background: bgColor }}
    >
      <div className="glass rounded-xl p-3 flex-shrink-0">
        <TypeIcon type={recherche.type} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-semibold text-[var(--text-primary)] text-sm truncate">
            {recherche.name}
          </span>
          {recherche.wave_number && (
            <span className="badge-glass text-[10px]">Vague {recherche.wave_number}</span>
          )}
          {recherche.success_method && (
            <MaterialIcon name="emoji_events" size={11} className="text-amber-400 flex-shrink-0" />
          )}
        </div>
        <div className="flex items-center gap-4 text-[11px] text-[var(--text-secondary)]">
          <span>{typeLabel(recherche.type)}</span>
          {recherche.target_count && (
            <span className="flex items-center gap-1">
              <MaterialIcon name="target" size={10} />
              {recherche.target_count} cibles
            </span>
          )}
          <span className="flex items-center gap-1">
            <MaterialIcon name="group" size={10} />
            {prospectsCount} prospect{prospectsCount > 1 ? 's' : ''}
          </span>
          {wonCount > 0 && (
            <span className="text-[rgba(52,211,153,0.8)]">
              {wonCount} gagné{wonCount > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {fillRate !== null && (
          <div className="mt-2 h-1 rounded-full bg-[rgba(0,0,0,0.06)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[rgba(52,211,153,0.6)] transition-all"
              style={{ width: `${Math.min(fillRate, 100)}%` }}
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <span
          className={`w-2 h-2 rounded-full ${STATUS_DOT[recherche.status ?? 'Planifiée'] ?? 'bg-gray-400'}`}
        />
        <span className="text-xs text-[var(--text-secondary)]">{recherche.status}</span>
      </div>
    </Link>
  )
}

function CategorySection({ cat, items }: { cat: string; items: Recherche[] }) {
  const meta = CATEGORY_META[cat]
  if (!meta || items.length === 0) return null

  return (
    <section>
      <div className="flex items-center gap-3 mb-3">
        <h2 className="heading-section text-[13px]">{meta.label}</h2>
        <span className="badge-glass text-[10px]">{items.length}</span>
        <span className="text-[10px] text-[var(--text-tertiary)]">{meta.description}</span>
        <div className="flex-1 glass-divider" />
      </div>
      <div className="space-y-3">
        {items.map((r) => (
          <CampaignCard key={r.id} recherche={r} bgColor={meta.color} />
        ))}
      </div>
    </section>
  )
}

export function RechercheTabs({ recherches }: { recherches: Recherche[] }) {
  const [statusFilter, setStatusFilter] = useState('tous')
  const [categoryFilter, setCategoryFilter] = useState('tous')

  // Counts for status bar (independent of category filter)
  const statusCounts = useMemo(() => {
    const base = categoryFilter === 'tous'
      ? recherches
      : recherches.filter((r) => (r.category ?? 'active') === categoryFilter)
    const counts: Record<string, number> = { tous: base.length }
    base.forEach((r) => {
      const s = r.status ?? 'Planifiée'
      counts[s] = (counts[s] ?? 0) + 1
    })
    return counts
  }, [recherches, categoryFilter])

  // Counts for category bar (independent of status filter)
  const categoryCounts = useMemo(() => {
    const base = statusFilter === 'tous'
      ? recherches
      : recherches.filter((r) => (r.status ?? 'Planifiée') === statusFilter)
    const counts: Record<string, number> = { tous: base.length }
    base.forEach((r) => {
      const c = r.category ?? 'active'
      counts[c] = (counts[c] ?? 0) + 1
    })
    return counts
  }, [recherches, statusFilter])

  // Filtered list (both filters combined)
  const filtered = useMemo(() => {
    return recherches.filter((r) => {
      if (statusFilter !== 'tous' && (r.status ?? 'Planifiée') !== statusFilter) return false
      if (categoryFilter !== 'tous' && (r.category ?? 'active') !== categoryFilter) return false
      return true
    })
  }, [recherches, statusFilter, categoryFilter])

  // Group filtered by category for "tous" view
  const byCategory: Record<string, Recherche[]> = {}
  filtered.forEach((r) => {
    const cat = r.category ?? 'active'
    if (!byCategory[cat]) byCategory[cat] = []
    byCategory[cat].push(r)
  })

  const showGrouped = categoryFilter === 'tous'

  return (
    <div className="space-y-6">
      {/* Filter bars */}
      <div className="space-y-2">
        <FilterBar
          label="Statut"
          options={STATUS_OPTIONS}
          value={statusFilter}
          onChange={setStatusFilter}
          counts={statusCounts}
        />
        <FilterBar
          label="Type"
          options={CATEGORY_OPTIONS}
          value={categoryFilter}
          onChange={setCategoryFilter}
          counts={categoryCounts}
        />
      </div>

      {/* Results */}
      <div className="space-y-8 animate-in fade-in duration-300">
        {filtered.length === 0 ? (
          <p className="text-sm text-[var(--text-tertiary)] text-center py-12">
            Aucune recherche ne correspond aux filtres.
          </p>
        ) : showGrouped ? (
          CATEGORY_ORDER.filter((cat) => byCategory[cat]?.length > 0).map((cat) => (
            <CategorySection key={cat} cat={cat} items={byCategory[cat]} />
          ))
        ) : (
          <div className="space-y-3">
            {filtered.map((r) => (
              <CampaignCard
                key={r.id}
                recherche={r}
                bgColor={CATEGORY_META[r.category ?? 'active']?.color ?? 'transparent'}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
