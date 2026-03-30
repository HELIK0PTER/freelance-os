import { SkeletonHeader, SkeletonKpiGrid } from '@/components/ui/skeletons'

export default function ProfileLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      <SkeletonHeader titleWidth="w-28" subtitleWidth="w-40" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile card skeleton */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex flex-col items-center gap-3">
            <div className="h-16 w-16 rounded-full bg-[rgba(0,0,0,0.06)] animate-pulse" />
            <div className="h-5 w-32 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
            <div className="h-3 w-40 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
          </div>
          <div className="space-y-3 pt-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-4 w-4 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
                <div className="h-3 w-24 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
              </div>
            ))}
          </div>
        </div>

        {/* Stats + Form skeleton */}
        <div className="lg:col-span-2 space-y-4">
          <SkeletonKpiGrid count={3} columns={3} />
          <div className="glass-card p-6 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-3 w-20 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
                <div className="h-9 w-full rounded-lg bg-[rgba(0,0,0,0.04)] animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
