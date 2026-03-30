import { SkeletonHeader, SkeletonKpiGrid, SkeletonChart } from '@/components/ui/skeletons'

export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      <SkeletonHeader titleWidth="w-40" subtitleWidth="w-24" />
      <SkeletonKpiGrid />

      {/* Main content skeleton */}
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <SkeletonChart />
        </div>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-card p-5 space-y-3">
              <div className="h-3 w-24 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, j) => (
                  <div key={j} className="flex items-center justify-between">
                    <div className="h-3 w-28 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
                    <div className="h-3 w-12 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
