import { createClient } from '@/lib/supabase/server'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import Link from 'next/link'
import { ClientFormPanel } from './clients/client-form-panel'

export default async function CRMDashboard() {
  const supabase = createClient()

  const [clientsRes, contactsRes, entreprisesRes, prospectsRes] = await Promise.all([
    supabase.from('clients').select('id', { count: 'exact', head: true }),
    supabase.from('contacts').select('id', { count: 'exact', head: true }),
    supabase.from('entreprises').select('id', { count: 'exact', head: true }),
    supabase.from('prospects').select('id', { count: 'exact', head: true }),
  ])

  const totalClients = clientsRes.count || 0
  const totalContacts = contactsRes.count || 0
  const totalEntreprises = entreprisesRes.count || 0
  const totalProspects = prospectsRes.count || 0

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-500">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="heading-display text-3xl mb-1">CRM</h1>
          <p className="text-[var(--text-secondary)]">
            Aperçu global de votre relation client.
          </p>
        </div>
        <div>
          <ClientFormPanel />
        </div>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="glass-card p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="label-muted">Prospects</span>
            <MaterialIcon name="target" size={16} className="opacity-50" />
          </div>
          <span className="heading-display text-4xl">{totalProspects}</span>
        </div>
        <div className="glass-card p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="label-muted">Entreprises</span>
            <MaterialIcon name="work" size={16} className="opacity-50" />
          </div>
          <span className="heading-display text-4xl">{totalEntreprises}</span>
        </div>
        <div className="glass-card p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="label-muted">Clients</span>
            <MaterialIcon name="business" size={16} className="opacity-50" />
          </div>
          <span className="heading-display text-4xl">{totalClients}</span>
        </div>
        <div className="glass-card p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="label-muted">Contacts</span>
            <MaterialIcon name="group" size={16} className="opacity-50" />
          </div>
          <span className="heading-display text-4xl">{totalContacts}</span>
        </div>
      </div>

      {/* Quick Access */}
      <h2 className="heading-section mb-4">Accès Rapides</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/developper/crm/prospection" className="glass-wet glass-card p-5 group transition-all hover:-translate-y-1">
          <MaterialIcon name="target" size={24} className="mb-3 text-[var(--text-secondary)] group-hover:text-[rgba(251,191,36,0.9)] transition-colors" />
          <h3 className="font-semibold text-sm mb-1">Pipeline Prospection</h3>
          <p className="text-xs text-[var(--text-tertiary)]">Gérer vos leads et conversions</p>
        </Link>
        <Link href="/developper/crm/prospection/recherche" className="glass-wet glass-card p-5 group transition-all hover:-translate-y-1">
          <MaterialIcon name="search" size={24} className="mb-3 text-[var(--text-secondary)] group-hover:text-[rgba(175,82,222,0.9)] transition-colors" />
          <h3 className="font-semibold text-sm mb-1">Recherche</h3>
          <p className="text-xs text-[var(--text-tertiary)]">Campagnes d&apos;acquisition</p>
        </Link>
        <Link href="/developper/crm/clients" className="glass-wet glass-card p-5 group transition-all hover:-translate-y-1">
          <MaterialIcon name="business" size={24} className="mb-3 text-[var(--text-secondary)] group-hover:text-[rgba(99,179,237,1)] transition-colors" />
          <h3 className="font-semibold text-sm mb-1">Clients</h3>
          <p className="text-xs text-[var(--text-tertiary)]">Gérer vos clients actifs</p>
        </Link>
        <Link href="/developper/crm/entreprises" className="glass-wet glass-card p-5 group transition-all hover:-translate-y-1">
          <MaterialIcon name="work" size={24} className="mb-3 text-[var(--text-secondary)] group-hover:text-[rgba(52,211,153,0.9)] transition-colors" />
          <h3 className="font-semibold text-sm mb-1">Entreprises</h3>
          <p className="text-xs text-[var(--text-tertiary)]">Annuaire des sociétés</p>
        </Link>
      </div>
    </div>
  )
}
