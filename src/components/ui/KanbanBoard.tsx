import { ReactNode, Children } from 'react'

/* ─── KanbanColumn ─────────────────────────────────── */

interface KanbanColumnProps {
  title: string
  count: number
  children?: ReactNode
  emptyMessage?: string
}

export function KanbanColumn({
  title,
  count,
  children,
  emptyMessage = 'Vide',
}: KanbanColumnProps) {
  const hasChildren = Children.count(children) > 0

  return (
    <div className="glass-strong rounded-2xl p-4 min-w-[260px] flex-shrink-0">
      <div className="flex items-center justify-between mb-3">
        <h3 className="heading-section text-[14px]">{title}</h3>
        <span className="badge-glass bg-[var(--glass-bg)] border border-[var(--glass-border)] text-[var(--text-tertiary)]">
          {count}
        </span>
      </div>
      <div className="space-y-2">
        {children}
        {!hasChildren && (
          <p className="text-[var(--text-tertiary)] text-xs text-center py-6">
            {emptyMessage}
          </p>
        )}
      </div>
    </div>
  )
}

/* ─── KanbanBoard ──────────────────────────────────── */

interface KanbanBoardProps {
  children: ReactNode
  layout?: 'grid' | 'scroll'
  columns?: number
}

export function KanbanBoard({
  children,
  layout = 'scroll',
  columns = 4,
}: KanbanBoardProps) {
  if (layout === 'grid') {
    // Map column count to Tailwind classes (static so Tailwind can purge)
    const gridClass =
      columns === 2
        ? 'grid grid-cols-1 md:grid-cols-2 gap-4'
        : columns === 3
          ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
          : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'

    return <div className={gridClass}>{children}</div>
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {children}
    </div>
  )
}
