import { ReactNode } from 'react'
import Link from 'next/link'

/* ─── Types ────────────────────────────────────────── */

interface GlassTableColumn<T> {
  key: string
  header: string
  render: (item: T) => ReactNode
  className?: string
}

interface GlassTableProps<T> {
  columns: GlassTableColumn<T>[]
  data: T[]
  rowKey: (item: T) => string
  onRowClick?: (item: T) => void
  rowHref?: (item: T) => string
}

/* ─── Component ────────────────────────────────────── */

export function GlassTable<T>({
  columns,
  data,
  rowKey,
  onRowClick,
  rowHref,
}: GlassTableProps<T>) {
  return (
    <div className="glass-card overflow-hidden">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-[rgba(255,255,255,0.05)]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`label-muted px-5 py-3 ${col.className ?? ''}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item) => {
            const key = rowKey(item)
            const cells = columns.map((col) => (
              <td
                key={col.key}
                className={`px-5 py-3 ${col.className ?? ''}`}
              >
                {col.render(item)}
              </td>
            ))

            // Row with link
            if (rowHref) {
              return (
                <tr key={key} className="border-b border-[rgba(255,255,255,0.03)] hover:bg-[var(--glass-bg-hover)] transition-colors">
                  {columns.map((col, i) => (
                    <td key={col.key} className={col.className ?? ''}>
                      <Link
                        href={rowHref(item)}
                        className={`block px-5 py-3 ${i === 0 ? 'text-[var(--text-primary)] font-medium' : ''}`}
                      >
                        {col.render(item)}
                      </Link>
                    </td>
                  ))}
                </tr>
              )
            }

            // Row with click handler
            if (onRowClick) {
              return (
                <tr
                  key={key}
                  onClick={() => onRowClick(item)}
                  className="border-b border-[rgba(255,255,255,0.03)] hover:bg-[var(--glass-bg-hover)] transition-colors cursor-pointer"
                >
                  {cells}
                </tr>
              )
            }

            // Plain row
            return (
              <tr
                key={key}
                className="border-b border-[rgba(255,255,255,0.03)] hover:bg-[var(--glass-bg-hover)] transition-colors"
              >
                {cells}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
