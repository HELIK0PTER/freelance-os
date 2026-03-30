import { SkeletonHeader, SkeletonTable } from '@/components/ui/skeletons'

export default function ClientsLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      <SkeletonHeader titleWidth="w-20" subtitleWidth="w-40" hasAction />
      <SkeletonTable columns={5} rows={6} />
    </div>
  )
}
