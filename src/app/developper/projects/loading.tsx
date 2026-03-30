import { SkeletonHeader, SkeletonKpiGrid, SkeletonTable } from '@/components/ui/skeletons'

export default function ProjectsLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      <SkeletonHeader hasAction />
      <SkeletonKpiGrid count={3} columns={3} />
      <SkeletonTable columns={4} rows={5} hasTitle />
    </div>
  )
}
