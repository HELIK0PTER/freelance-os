export default function ProjectDetailLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-48 rounded-lg bg-[rgba(0,0,0,0.06)] animate-pulse" />
          <div className="h-4 w-32 rounded-lg bg-[rgba(0,0,0,0.04)] animate-pulse" />
        </div>
        <div className="flex gap-2">
          <div className="h-5 w-16 rounded-full bg-[rgba(0,0,0,0.04)] animate-pulse" />
          <div className="h-5 w-20 rounded-full bg-[rgba(0,0,0,0.04)] animate-pulse" />
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="glass-card p-5 space-y-3">
            <div className="h-3 w-20 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
            <div className="h-7 w-16 rounded-lg bg-[rgba(0,0,0,0.06)] animate-pulse" />
          </div>
        ))}
      </div>

      {/* Tabs skeleton */}
      <div className="flex gap-4 border-b border-[rgba(0,0,0,0.05)] pb-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-4 w-20 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
        ))}
      </div>

      {/* Content skeleton */}
      <div className="glass-card overflow-hidden">
        <div className="divide-y divide-[rgba(0,0,0,0.03)]">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="px-5 py-4 flex items-center justify-between">
              <div className="space-y-2">
                <div className="h-4 w-44 rounded bg-[rgba(0,0,0,0.05)] animate-pulse" />
                <div className="h-3 w-28 rounded bg-[rgba(0,0,0,0.04)] animate-pulse" />
              </div>
              <div className="h-5 w-20 rounded-full bg-[rgba(0,0,0,0.04)] animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
