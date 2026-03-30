import { SkeletonHeader } from '@/components/ui/skeletons'

export default function SettingsLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      <SkeletonHeader titleWidth="w-28" subtitleWidth="w-44" />

      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="glass-card p-6 space-y-4">
            <div className="h-5 w-36 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, j) => (
                <div key={j} className="flex items-center justify-between">
                  <div className="h-4 w-40 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
                  <div className="h-6 w-10 rounded-full bg-[rgba(0,0,0,0.04)] animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
