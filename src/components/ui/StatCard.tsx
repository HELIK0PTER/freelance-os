interface StatCardProps {
  label: string
  value: string | number
  subtitle?: string
}

export function StatCard({ label, value, subtitle }: StatCardProps) {
  return (
    <div className="glass-card glass-wet p-5">
      <span className="label-muted">{label}</span>
      <div className="heading-display text-[28px] mt-2">{value}</div>
      {subtitle && (
        <p className="text-[12px] text-[var(--text-tertiary)] mt-1">{subtitle}</p>
      )}
    </div>
  )
}
