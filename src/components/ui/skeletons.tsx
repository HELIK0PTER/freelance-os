/**
 * Skeleton building blocks for loading.tsx files.
 *
 * Chaque primitive reproduit le style glassmorphism existant
 * (animate-pulse, bg-[rgba(0,0,0,0.0X)], glass-card) pour
 * rester visuellement cohérent avec le design system.
 */

/* ─── SkeletonHeader ───────────────────────────────── */

interface SkeletonHeaderProps {
  titleWidth?: string
  subtitleWidth?: string
  hasAction?: boolean
}

export function SkeletonHeader({
  titleWidth = 'w-24',
  subtitleWidth = 'w-28',
  hasAction = false,
}: SkeletonHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="space-y-2">
        <div className={`h-7 ${titleWidth} rounded-lg bg-[rgba(0,0,0,0.06)] animate-pulse`} />
        <div className={`h-4 ${subtitleWidth} rounded-lg bg-[rgba(0,0,0,0.04)] animate-pulse`} />
      </div>
      {hasAction && (
        <div className="h-9 w-32 rounded-xl bg-[rgba(0,0,0,0.05)] animate-pulse" />
      )}
    </div>
  )
}

/* ─── SkeletonKpiGrid ──────────────────────────────── */

interface SkeletonKpiGridProps {
  count?: number
  columns?: number
}

export function SkeletonKpiGrid({
  count = 4,
  columns = 4,
}: SkeletonKpiGridProps) {
  const gridClass =
    columns === 2
      ? 'grid grid-cols-1 sm:grid-cols-2 gap-4'
      : columns === 3
        ? 'grid grid-cols-1 sm:grid-cols-3 gap-4'
        : 'grid grid-cols-2 lg:grid-cols-4 gap-4'

  return (
    <div className={gridClass}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="glass-card p-5 space-y-3">
          <div className="h-3 w-20 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
          <div className="h-7 w-28 rounded-lg bg-[rgba(0,0,0,0.06)] animate-pulse" />
        </div>
      ))}
    </div>
  )
}

/* ─── SkeletonTable ────────────────────────────────── */

interface SkeletonTableProps {
  columns?: number
  rows?: number
  hasTitle?: boolean
}

export function SkeletonTable({
  columns = 5,
  rows = 6,
  hasTitle = false,
}: SkeletonTableProps) {
  // Generate varying widths for header cells
  const headerWidths = ['w-16', 'w-16', 'w-20', 'w-16', 'w-16', 'w-20', 'w-16']
  // Varying widths for data cells
  const cellWidths = ['w-32', 'w-20', 'w-6', 'w-6', 'w-20', 'w-16', 'w-12']

  return (
    <div className="glass-card overflow-hidden">
      {hasTitle && (
        <div className="px-5 py-4 border-b border-[rgba(0,0,0,0.05)]">
          <div className="h-4 w-32 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
        </div>
      )}
      <div className={`grid grid-cols-${columns} gap-4 px-5 py-3 border-b border-[rgba(0,0,0,0.05)]`}>
        {Array.from({ length: columns }).map((_, i) => (
          <div key={i} className={`h-3 ${headerWidths[i % headerWidths.length]} rounded bg-[rgba(0,0,0,0.05)] animate-pulse`} />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className={`grid grid-cols-${columns} gap-4 px-5 py-3.5 border-b border-[rgba(0,0,0,0.03)]`}>
          {Array.from({ length: columns }).map((_, j) => (
            <div key={j} className={`h-4 ${cellWidths[j % cellWidths.length]} ${j === 1 ? 'rounded-full' : 'rounded'} bg-[rgba(0,0,0,0.04)] animate-pulse`} />
          ))}
        </div>
      ))}
    </div>
  )
}

/* ─── SkeletonKanban ───────────────────────────────── */

interface SkeletonKanbanProps {
  columnCount?: number
  cardsPerColumn?: number[]
  layout?: 'grid' | 'scroll'
}

export function SkeletonKanban({
  columnCount = 4,
  cardsPerColumn,
  layout = 'grid',
}: SkeletonKanbanProps) {
  const cards = cardsPerColumn ?? Array.from({ length: columnCount }, () => 3)

  const containerClass = layout === 'grid'
    ? `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-${columnCount} gap-4`
    : 'flex gap-4 overflow-x-auto pb-4'

  return (
    <div className={containerClass}>
      {Array.from({ length: columnCount }).map((_, colIdx) => (
        <div key={colIdx} className="glass-strong rounded-2xl p-4 min-w-[260px] flex-shrink-0 space-y-3">
          {/* Column header */}
          <div className="flex items-center justify-between">
            <div className="h-4 w-16 rounded bg-[rgba(0,0,0,0.06)] animate-pulse" />
            <div className="h-5 w-5 rounded-full bg-[rgba(0,0,0,0.04)] animate-pulse" />
          </div>
          {/* Cards */}
          {Array.from({ length: cards[colIdx] ?? 2 }).map((_, cardIdx) => (
            <div key={cardIdx} className="glass-card p-3 space-y-2">
              <div className="h-3.5 w-full rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
              <div className="h-3 w-2/3 rounded bg-[rgba(0,0,0,0.03)] animate-pulse" />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

/* ─── SkeletonChart ────────────────────────────────── */

interface SkeletonChartProps {
  height?: string
  hasTitle?: boolean
}

export function SkeletonChart({
  height = 'h-[220px]',
  hasTitle = true,
}: SkeletonChartProps) {
  return (
    <div className="glass-card p-5 space-y-4">
      {hasTitle && (
        <div className="h-4 w-32 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
      )}
      <div className={`${height} rounded-xl bg-[rgba(0,0,0,0.03)] animate-pulse`} />
    </div>
  )
}
