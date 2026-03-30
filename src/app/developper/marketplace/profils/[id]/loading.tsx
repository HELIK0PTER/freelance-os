export default function ProfilDetailLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 glass rounded-lg" />
        <div className="space-y-2">
          <div className="h-7 w-56 glass rounded-lg" />
          <div className="h-4 w-32 glass rounded" />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="glass-card p-5 space-y-3">
            <div className="h-3 w-20 glass rounded" />
            <div className="h-8 w-12 glass rounded" />
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="glass-card p-6 space-y-3">
            <div className="h-5 w-28 glass rounded" />
            <div className="h-3 w-full glass rounded" />
            <div className="h-3 w-3/4 glass rounded" />
          </div>
          <div className="glass-card p-6 space-y-3">
            <div className="h-5 w-40 glass rounded" />
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-12 w-full glass rounded-lg" />
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-5">
          <div className="glass-card p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 glass rounded-full" />
              <div className="space-y-1.5">
                <div className="h-4 w-28 glass rounded" />
                <div className="h-3 w-36 glass rounded" />
              </div>
            </div>
          </div>
          <div className="h-11 w-full glass rounded-xl" />
        </div>
      </div>
    </div>
  )
}
