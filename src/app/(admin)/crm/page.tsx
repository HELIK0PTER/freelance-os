import { createClient } from '@/lib/supabase/server'
import { Users, Building2 } from 'lucide-react'
import Link from 'next/link'
import { ClientFormPanel } from './clients/client-form-panel'

export default async function CRMDashboard() {
  const supabase = createClient()
  
  // Fetch stats concurrently
  const [clientsRes, contactsRes] = await Promise.all([
    supabase.from('clients').select('id', { count: 'exact', head: true }),
    supabase.from('contacts').select('id', { count: 'exact', head: true })
  ])

  const totalClients = clientsRes.count || 0
  const totalContacts = contactsRes.count || 0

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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="glass-card p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="label-muted">Total Clients</span>
            <Building2 size={16} className="opacity-50" />
          </div>
          <span className="heading-display text-4xl">{totalClients}</span>
        </div>
        
        <div className="glass-card p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="label-muted">Total Contacts</span>
            <Users size={16} className="opacity-50" />
          </div>
          <span className="heading-display text-4xl">{totalContacts}</span>
        </div>
      </div>

      {/* Quick Access */}
      <h2 className="heading-section mb-4">Accès Rapides</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/crm/clients" className="glass-wet glass-card p-5 group transition-all hover:-translate-y-1">
          <Building2 size={24} className="mb-3 text-[var(--text-secondary)] group-hover:text-[rgba(99,179,237,1)] transition-colors" />
          <h3 className="font-semibold text-sm mb-1">Liste des Clients</h3>
          <p className="text-xs text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]">Gérer vos entreprises et leads</p>
        </Link>
        <Link href="/crm/contacts" className="glass-wet glass-card p-5 group transition-all hover:-translate-y-1">
          <Users size={24} className="mb-3 text-[var(--text-secondary)] group-hover:text-[rgba(52,211,153,0.9)] transition-colors" />
          <h3 className="font-semibold text-sm mb-1">Annuaire Contacts</h3>
          <p className="text-xs text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]">Accéder à vos contacts</p>
        </Link>
      </div>
    </div>
  )
}
