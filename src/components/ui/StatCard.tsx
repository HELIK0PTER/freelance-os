import Link from 'next/link'

interface StatCardProps {
  label: string
  value: string | number
  subtitle?: string
  href?: string
}

export function StatCard({ label, value, subtitle, href }: StatCardProps) {
  const content = (
    <div className={`glass-card glass-wet p-5 transition-all duration-200 ${href ? 'hover:-translate-y-0.5 cursor-pointer' : ''}`}>
      <span className="label-muted">{label}</span>
      <div className="heading-display text-[28px] mt-2">{value}</div>
      {subtitle && (
        <p className="text-[12px] text-[var(--text-tertiary)] mt-1">{subtitle}</p>
      )}
    </div>
  )

  if (href) {
    return (
      <Link href={href} className="block">
        {content}
      </Link>
    )
  }

  return content
}
