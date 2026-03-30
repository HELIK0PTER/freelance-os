import { SkeletonHeader, SkeletonKanban } from '@/components/ui/skeletons'

export default function ProspectionLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      <SkeletonHeader titleWidth="w-32" hasAction />
      <SkeletonKanban columnCount={7} cardsPerColumn={[3, 3, 1, 1, 1, 1, 1]} layout="scroll" />
    </div>
  )
}
