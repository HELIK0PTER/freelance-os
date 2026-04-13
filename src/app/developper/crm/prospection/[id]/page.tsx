import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getProspect } from '@/lib/actions/prospects'
import { getEntreprisesForSelect } from '@/lib/actions/entreprises'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { PageHeader } from '@/components/ui/PageHeader'
import { ProspectStatusPanel } from './prospect-status-panel'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { CopyButton } from '@/components/ui/copy-button'

export default async function ProspectDetailPage({
  params,
}: {
  params: { id: string }
}) {
  let prospect: Awaited<ReturnType<typeof getProspect>>
  try {
    prospect = await getProspect(params.id)
  } catch {
    notFound()
  }

  const entreprises = await getEntreprisesForSelect()
  const campaign = prospect.campaigns as { id: string; name: string; type: string | null } | null

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={prospect.name}
        backHref="/developper/crm/prospection"
        action={<StatusBadge status={prospect.status} />}
      />

      {/* Status update (client component) */}
      <ProspectStatusPanel
        prospectId={prospect.id}
        currentStatus={prospect.status ?? 'Nouveau lead'}
        isConverted={!!prospect.converted_to_client_id}
        prospect={{
          id: prospect.id,
          name: prospect.name,
          email: prospect.email,
          company: prospect.company,
          estimated_budget: prospect.estimated_budget,
          notes: prospect.notes,
        }}
        entreprises={entreprises}
      />

      {/* Informations */}
      <div className="glass-card p-5">
        <h2 className="heading-section mb-4">Informations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          {prospect.email && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="mail" size={14} />
              <a
                href={`mailto:${prospect.email}`}
                className="hover:text-[rgba(99,179,237,1)] transition-colors"
              >
                {prospect.email}
              </a>
              <CopyButton value={prospect.email} />
            </div>
          )}
          {prospect.company && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="business" size={14} />
              {prospect.company}
            </div>
          )}
          {prospect.estimated_budget && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="euro" size={14} />
              {prospect.estimated_budget}
            </div>
          )}
          {prospect.follow_up_date && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="calendar_today" size={14} />
              Relance :{' '}
              {new Intl.DateTimeFormat('fr-FR', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
              }).format(new Date(prospect.follow_up_date))}
            </div>
          )}
          {prospect.source && (
            <div className="flex items-center gap-2">
              <span className="badge-glass text-[10px]">{prospect.source}</span>
            </div>
          )}
          {campaign && (
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <MaterialIcon name="layers" size={14} />
              <Link
                href={`/developper/crm/prospection/recherche/${campaign.id}`}
                className="hover:text-[rgba(99,179,237,1)] transition-colors"
              >
                {campaign.name}
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Notes */}
      {prospect.notes && (
        <div className="glass-card p-5">
          <h2 className="heading-section mb-3">Notes</h2>
          <p className="text-sm text-[var(--text-secondary)] whitespace-pre-wrap">
            {prospect.notes}
          </p>
        </div>
      )}
    </div>
  )
}
