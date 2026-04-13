import Link from 'next/link'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

interface PageHeaderProps {
  title: string
  subtitle?: string
  backHref?: string
  action?: React.ReactNode
}

export function PageHeader({ title, subtitle, backHref, action }: PageHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-center gap-3">
        {backHref && (
          <Link
            href={backHref}
            className="btn-glass p-2 rounded-lg"
          >
            <MaterialIcon name="arrow_back" size={16} />
          </Link>
        )}
        <div>
          <h1 className="heading-display text-[28px]">{title}</h1>
          {subtitle && (
            <p className="text-[var(--text-secondary)] mt-1">{subtitle}</p>
          )}
        </div>
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}
