import { SkeletonHeader } from '@/components/ui/skeletons'

export default function OfferDetailLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      <SkeletonHeader titleWidth="w-96" subtitleWidth="w-48" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="flex gap-3">
            <div className="h-6 w-32 rounded-full bg-[rgba(0,0,0,0.04)] animate-pulse" />
            <div className="h-6 w-20 rounded-full bg-[rgba(0,0,0,0.04)] animate-pulse" />
          </div>
          <div className="glass-card p-6 space-y-3">
            <div className="h-5 w-28 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
            <div className="space-y-2">
              <div className="h-3 w-full rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
              <div className="h-3 w-4/5 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
            </div>
          </div>
        </div>
        <div className="space-y-5">
          <div className="glass-card p-5 space-y-4">
            <div className="h-5 w-24 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[rgba(0,0,0,0.05)] animate-pulse" />
              <div className="space-y-1.5">
                <div className="h-4 w-28 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
                <div className="h-3 w-36 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
              </div>
            </div>
          </div>
          <div className="h-10 w-full rounded-xl bg-[rgba(0,0,0,0.05)] animate-pulse" />
        </div>
      </div>
    </div>
  )
}
