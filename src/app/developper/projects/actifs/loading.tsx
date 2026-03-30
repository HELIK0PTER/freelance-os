import { SkeletonHeader, SkeletonKpiGrid } from '@/components/ui/skeletons'

export default function ActiveProjectsLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      <SkeletonHeader titleWidth="w-32" subtitleWidth="w-24" hasAction />
      <SkeletonKpiGrid count={3} columns={3} />

      {/* Project cards skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="glass-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-4 w-40 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
              <div className="h-5 w-20 rounded-full bg-[rgba(0,0,0,0.04)] animate-pulse" />
            </div>
            <div className="h-3 w-28 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
            <div className="flex gap-4">
              <div className="h-3 w-16 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
              <div className="h-3 w-16 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
              <div className="h-3 w-20 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
