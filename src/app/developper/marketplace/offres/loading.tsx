import { SkeletonHeader } from '@/components/ui/skeletons'

export default function OffresLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      <SkeletonHeader titleWidth="w-40" subtitleWidth="w-24" hasAction />

      {/* Tabs */}
      <div className="flex gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-8 w-28 rounded-lg bg-[rgba(0,0,0,0.04)] animate-pulse" />
        ))}
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="glass-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-5 w-20 rounded-full bg-[rgba(0,0,0,0.04)] animate-pulse" />
              <div className="h-4 w-16 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
            </div>
            <div className="h-4 w-48 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
            <div className="h-3 w-full rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
            <div className="flex gap-1.5">
              {Array.from({ length: 3 }).map((_, j) => (
                <div key={j} className="h-5 w-16 rounded-full bg-[rgba(0,0,0,0.04)] animate-pulse" />
              ))}
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-[rgba(0,0,0,0.04)]">
              <div className="h-7 w-7 rounded-full bg-[rgba(0,0,0,0.05)] animate-pulse" />
              <div className="h-3 w-24 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
