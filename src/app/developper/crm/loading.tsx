import { SkeletonHeader, SkeletonKanban } from '@/components/ui/skeletons'

export default function CrmLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      <SkeletonHeader titleWidth="w-16" subtitleWidth="w-32" hasAction />
      <SkeletonKanban columnCount={5} cardsPerColumn={[3, 2, 1, 1, 1]} layout="scroll" />
    </div>
  )
}
