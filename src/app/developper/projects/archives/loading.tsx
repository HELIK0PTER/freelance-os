import { SkeletonHeader } from '@/components/ui/skeletons'

export default function ArchivesProjectsLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      <SkeletonHeader />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="glass-card p-5 space-y-3">
            <div className="h-4 w-36 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
            <div className="h-3 w-24 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
            <div className="h-5 w-20 rounded-full bg-[rgba(0,0,0,0.04)] animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  )
}
