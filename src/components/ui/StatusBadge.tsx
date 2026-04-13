const statusColors: Record<string, string> = {
  // Tickets / Tasks
  'Nouveau': 'bg-[rgba(0,0,0,0.05)] text-[var(--md3-on-surface-variant)]',
  'Backlog': 'bg-[rgba(0,0,0,0.05)] text-[var(--md3-on-surface-variant)]',
  'En cours': 'bg-[rgba(0,91,194,0.12)] text-[#005bc2]',
  'À tester': 'bg-[rgba(251,191,36,0.15)] text-[rgba(161,118,0,0.95)]',
  'Terminé': 'bg-[rgba(0,111,38,0.12)] text-[#006f26]',
  'Annulé': 'bg-[rgba(168,56,54,0.12)] text-[#a83836]',
  // Projects
  'Pourparlers': 'bg-[rgba(142,47,189,0.12)] text-[#8e2fbd]',
  'Livré': 'bg-[rgba(0,111,38,0.12)] text-[#006f26]',
  // Clients
  'Client Actif': 'bg-[rgba(0,111,38,0.12)] text-[#006f26]',
  'Client Inactif': 'bg-[rgba(0,0,0,0.05)] text-[var(--md3-on-surface-variant)]',
  'Prospect': 'bg-[rgba(142,47,189,0.12)] text-[#8e2fbd]',
  // Finances
  'En attente': 'bg-[rgba(251,191,36,0.15)] text-[rgba(161,118,0,0.95)]',
  'Payé': 'bg-[rgba(0,111,38,0.12)] text-[#006f26]',
  'En retard': 'bg-[rgba(168,56,54,0.12)] text-[#a83836]',
  // Prospects
  'Nouveau lead': 'bg-[rgba(0,91,194,0.12)] text-[#005bc2]',
  'Contacté': 'bg-[rgba(142,47,189,0.12)] text-[#8e2fbd]',
  'Qualifié': 'bg-[rgba(251,191,36,0.15)] text-[rgba(161,118,0,0.95)]',
  'Proposition': 'bg-[rgba(251,191,36,0.15)] text-[rgba(161,118,0,0.95)]',
  'Gagné': 'bg-[rgba(0,111,38,0.12)] text-[#006f26]',
  'Perdu': 'bg-[rgba(168,56,54,0.12)] text-[#a83836]',
  // Priorities
  'P0': 'bg-[rgba(168,56,54,0.15)] text-[#a83836]',
  'P1': 'bg-[rgba(251,191,36,0.15)] text-[rgba(161,118,0,0.95)]',
  'P2': 'bg-[rgba(0,91,194,0.12)] text-[#005bc2]',
  'P3': 'bg-[rgba(0,0,0,0.05)] text-[var(--md3-on-surface-variant)]',
  'Urgente': 'bg-[rgba(168,56,54,0.18)] text-[#a83836]',
  'Haute': 'bg-[rgba(251,191,36,0.15)] text-[rgba(161,118,0,0.95)]',
  'Moyenne': 'bg-[rgba(0,91,194,0.12)] text-[#005bc2]',
  'Basse': 'bg-[rgba(0,0,0,0.05)] text-[var(--md3-on-surface-variant)]',
  // Side projects
  'En réflexion': 'bg-[rgba(142,47,189,0.12)] text-[#8e2fbd]',
  'À lancer': 'bg-[rgba(251,191,36,0.15)] text-[rgba(161,118,0,0.95)]',
  'En pause': 'bg-[rgba(0,0,0,0.05)] text-[var(--md3-on-surface-variant)]',
  // Marketplace
  'Disponible': 'bg-[rgba(0,111,38,0.12)] text-[#006f26]',
  'Clôturée': 'bg-[rgba(0,0,0,0.05)] text-[var(--md3-on-surface-variant)]',
  // Applications
  'Acceptée': 'bg-[rgba(0,111,38,0.12)] text-[#006f26]',
  'Refusée': 'bg-[rgba(168,56,54,0.12)] text-[#a83836]',
}

export function StatusBadge({ status }: { status: string | null }) {
  if (!status) return null
  const colors = statusColors[status] ?? 'bg-[rgba(0,0,0,0.05)] text-[var(--md3-on-surface-variant)]'
  return (
    <span className={`badge-glass border border-[var(--glass-border-strong)] ${colors}`}>
      {status}
    </span>
  )
}
