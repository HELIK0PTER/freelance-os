import { SkeletonHeader } from '@/components/ui/skeletons'

export default function ContactsLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      <SkeletonHeader hasAction />

      {/* Card grid skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="glass-card p-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-[rgba(0,0,0,0.05)] animate-pulse" />
              <div className="space-y-1.5 flex-1">
                <div className="h-4 w-28 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
                <div className="h-3 w-20 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-3 w-40 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
              <div className="h-3 w-32 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
