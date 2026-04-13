import { fetchProjectsByBucket } from '@/lib/actions/projects'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import Link from 'next/link'
import { MaterialIcon } from '@/components/ui/MaterialIcon'

export default async function ArchivesBucketPage() {
  const projects = await fetchProjectsByBucket('archived')

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title="Archives"
        subtitle={`${projects.length} projet${projects.length > 1 ? 's' : ''} archivé${projects.length > 1 ? 's' : ''}`}
      />

      <div className="glass rounded-xl px-4 py-3 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
        <MaterialIcon name="archive" size={14} className="text-[var(--text-tertiary)]" />
        Projets terminés, mis en pause ou abandonnés. Aucune action active dans ce bucket.
      </div>

      {projects.length === 0 ? (
        <EmptyState message="Aucun projet archivé." />
      ) : (
        <div className="space-y-2">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/developper/projects/${project.id}`}
              className="glass rounded-xl px-5 py-4 flex items-center gap-4 hover:bg-[var(--glass-bg-hover)] transition-colors opacity-75 hover:opacity-100"
            >
              <MaterialIcon name="business" size={14} className="text-[var(--text-tertiary)] flex-shrink-0" />
              <span className="flex-1 text-sm text-[var(--text-secondary)]">{project.name}</span>
              {project.clients?.name && (
                <span className="text-[11px] text-[var(--text-tertiary)]">{project.clients.name}</span>
              )}
              <StatusBadge status={project.status} />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
