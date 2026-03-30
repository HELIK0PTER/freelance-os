import { SkeletonHeader, SkeletonKpiGrid, SkeletonChart, SkeletonTable } from '@/components/ui/skeletons'

export default function FinancesLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      <SkeletonHeader subtitleWidth="w-20" hasAction />
      <SkeletonKpiGrid />

      {/* Chart + breakdown */}
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-4">
          <SkeletonChart />
          {/* Breakdown skeleton */}
          <div className="glass-card p-5 space-y-4">
            <div className="h-4 w-36 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between">
                  <div className="h-3 w-32 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
                  <div className="h-3 w-20 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
                </div>
                <div className="h-1.5 rounded-full bg-[rgba(0,0,0,0.04)] animate-pulse" />
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar skeletons */}
        <div className="space-y-4">
          <div className="glass-card p-5 space-y-4">
            <div className="h-4 w-40 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="glass rounded-xl p-3 space-y-2">
                <div className="h-3.5 w-32 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
                <div className="h-4 w-20 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
                <div className="h-3 w-28 rounded bg-[rgba(0,0,0,0.03)] animate-pulse" />
              </div>
            ))}
          </div>
          <div className="glass-card p-5 space-y-2">
            <div className="h-3 w-24 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
            <div className="h-8 w-36 rounded-lg bg-[rgba(0,0,0,0.06)] animate-pulse" />
          </div>
        </div>
      </div>

      <SkeletonTable columns={6} rows={6} hasTitle />
    </div>
  )
}
