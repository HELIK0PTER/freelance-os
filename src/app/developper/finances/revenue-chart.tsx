'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

interface MonthlyData {
  month: string
  projets: number
  saas: number
  commissions: number
}

interface RevenueChartProps {
  data: MonthlyData[]
}

function CustomTooltip({ active, payload, label }: {
  active?: boolean
  payload?: Array<{ name: string; value: number; color: string }>
  label?: string
}) {
  if (!active || !payload?.length) return null

  const total = payload.reduce((s, p) => s + p.value, 0)

  return (
    <div
      className="glass-strong rounded-xl p-3 border border-[var(--glass-border)] text-xs space-y-1.5 shadow-lg"
      style={{ minWidth: 160 }}
    >
      <p className="label-muted">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5" style={{ color: p.color }}>
            <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
            {p.name}
          </span>
          <span className="font-semibold tabular-nums text-[var(--text-primary)]">
            {p.value.toLocaleString('fr-FR')} €
          </span>
        </div>
      ))}
      <div className="border-t border-[var(--glass-border)] pt-1.5 flex justify-between">
        <span className="text-[var(--text-secondary)]">Total</span>
        <span className="font-bold text-[var(--text-primary)] tabular-nums">
          {total.toLocaleString('fr-FR')} €
        </span>
      </div>
    </div>
  )
}

export function RevenueChart({ data }: RevenueChartProps) {
  if (data.every((d) => d.projets === 0 && d.saas === 0 && d.commissions === 0)) {
    return (
      <div className="flex items-center justify-center h-[220px]">
        <p className="text-[var(--text-tertiary)] text-sm">Aucune donnée financière</p>
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} barSize={14} barCategoryGap="30%">
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="rgba(0,0,0,0.04)"
          vertical={false}
        />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 11, fill: 'rgba(0,0,0,0.45)' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: 'rgba(0,0,0,0.45)' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
          width={36}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.02)', radius: 8 }} />
        <Legend
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 11, color: 'rgba(0,0,0,0.55)', paddingTop: 12 }}
        />
        <Bar dataKey="projets" name="Projets" fill="rgba(99,179,237,0.75)" radius={[4, 4, 0, 0]} />
        <Bar dataKey="saas"    name="SaaS"    fill="rgba(167,139,250,0.75)" radius={[4, 4, 0, 0]} />
        <Bar dataKey="commissions" name="Commissions" fill="rgba(52,211,153,0.65)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
