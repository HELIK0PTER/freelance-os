import { SkeletonHeader, SkeletonKanban } from '@/components/ui/skeletons'

export default function TasksLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      <SkeletonHeader titleWidth="w-20" subtitleWidth="w-24" hasAction />
      <SkeletonKanban columnCount={4} cardsPerColumn={[4, 2, 1, 1]} layout="grid" />
    </div>
  )
}
