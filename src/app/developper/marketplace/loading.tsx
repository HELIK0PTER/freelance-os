import { SkeletonHeader, SkeletonKpiGrid } from '@/components/ui/skeletons'

export default function MarketplaceLoading() {
  return (
    <div className="space-y-8 animate-fade-in">
      <SkeletonHeader titleWidth="w-40" subtitleWidth="w-64" />
      <SkeletonKpiGrid />

      {/* Quick access */}
      <div className="space-y-4">
        <div className="h-4 w-28 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-card p-5 space-y-3">
              <div className="h-6 w-6 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
              <div className="h-4 w-32 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
              <div className="h-3 w-48 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
            </div>
          ))}
        </div>
      </div>

      {/* Recent activity */}
      <div className="space-y-4">
        <div className="h-4 w-32 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="glass-card p-4 flex items-center gap-4">
            <div className="h-10 w-10 rounded-xl bg-[rgba(0,0,0,0.05)] animate-pulse" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-48 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
              <div className="h-3 w-32 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
            </div>
            <div className="h-5 w-20 rounded-full bg-[rgba(0,0,0,0.04)] animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  )
}
