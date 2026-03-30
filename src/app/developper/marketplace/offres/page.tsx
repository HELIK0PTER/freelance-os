import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/ui/PageHeader'
import { CollaborationOfferPanel } from './collaboration-offer-panel'
import { OfferFilters } from './offer-filters'

export default async function OffresPage() {
  const supabase = createClient()

  const [offersRes, projectsRes] = await Promise.all([
    supabase
      .from('marketplace_offers')
      .select('*, profiles:created_by(id, full_name, email, avatar_url), projects:project_id(id, name, status, budget), offer_applications(id)')
      .order('created_at', { ascending: false }),
    supabase.from('projects').select('id, name, budget').eq('bucket', 'active'),
  ])

  const offers = offersRes.data ?? []
  const projects = projectsRes.data ?? []

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title="Offres & Cessions"
        subtitle={`${offers.length} offre${offers.length > 1 ? 's' : ''} publiée${offers.length > 1 ? 's' : ''}`}
        backHref="/developper/marketplace"
        action={<CollaborationOfferPanel projects={projects} />}
      />

      <OfferFilters offers={offers as Parameters<typeof OfferFilters>[0]['offers']} />
    </div>
  )
}
