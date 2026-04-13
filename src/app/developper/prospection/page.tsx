import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/ui/PageHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { ProspectFormPanel } from './prospect-form-panel'
import { ProspectionLegacyKanban } from './prospection-legacy-kanban'

export default async function ProspectionPage() {
  const supabase = createClient()
  const { data } = await supabase
    .from('prospects')
    .select('*')
    .order('created_at', { ascending: false })

  const prospects = (data ?? []).map((p) => ({
    ...p,
    status: p.status ?? 'Nouveau lead',
  }))

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Prospection"
        subtitle={`${prospects.length} prospect${prospects.length > 1 ? 's' : ''}`}
        action={<ProspectFormPanel />}
      />

      {prospects.length === 0 ? (
        <EmptyState message="Aucun prospect pour le moment." />
      ) : (
        <ProspectionLegacyKanban prospects={prospects} />
      )}
    </div>
  )
}
