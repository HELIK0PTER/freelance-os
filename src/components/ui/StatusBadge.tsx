const statusColors: Record<string, string> = {
  // Tickets / Tasks
  'Nouveau': 'bg-[rgba(255,255,255,0.08)] text-[rgba(255,255,255,0.55)]',
  'Backlog': 'bg-[rgba(255,255,255,0.08)] text-[rgba(255,255,255,0.55)]',
  'En cours': 'bg-[rgba(99,179,237,0.15)] text-[rgba(99,179,237,0.95)]',
  'À tester': 'bg-[rgba(251,191,36,0.15)] text-[rgba(251,191,36,0.95)]',
  'Terminé': 'bg-[rgba(52,211,153,0.15)] text-[rgba(52,211,153,0.95)]',
  'Annulé': 'bg-[rgba(248,113,113,0.15)] text-[rgba(248,113,113,0.95)]',
  // Projects
  'Pourparlers': 'bg-[rgba(167,139,250,0.15)] text-[rgba(167,139,250,0.95)]',
  'Livré': 'bg-[rgba(52,211,153,0.15)] text-[rgba(52,211,153,0.95)]',
  // Clients
  'Client Actif': 'bg-[rgba(52,211,153,0.15)] text-[rgba(52,211,153,0.95)]',
  'Client Inactif': 'bg-[rgba(255,255,255,0.08)] text-[rgba(255,255,255,0.55)]',
  'Prospect': 'bg-[rgba(167,139,250,0.15)] text-[rgba(167,139,250,0.95)]',
  // Finances
  'En attente': 'bg-[rgba(251,191,36,0.15)] text-[rgba(251,191,36,0.95)]',
  'Payé': 'bg-[rgba(52,211,153,0.15)] text-[rgba(52,211,153,0.95)]',
  'En retard': 'bg-[rgba(248,113,113,0.15)] text-[rgba(248,113,113,0.95)]',
  // Prospects
  'Nouveau lead': 'bg-[rgba(99,179,237,0.15)] text-[rgba(99,179,237,0.95)]',
  'Contacté': 'bg-[rgba(167,139,250,0.15)] text-[rgba(167,139,250,0.95)]',
  'Qualifié': 'bg-[rgba(251,191,36,0.15)] text-[rgba(251,191,36,0.95)]',
  'Proposition': 'bg-[rgba(251,191,36,0.15)] text-[rgba(251,191,36,0.95)]',
  'Gagné': 'bg-[rgba(52,211,153,0.15)] text-[rgba(52,211,153,0.95)]',
  'Perdu': 'bg-[rgba(248,113,113,0.15)] text-[rgba(248,113,113,0.95)]',
  // Priorities
  'P0': 'bg-[rgba(248,113,113,0.15)] text-[rgba(248,113,113,0.95)]',
  'P1': 'bg-[rgba(251,191,36,0.15)] text-[rgba(251,191,36,0.95)]',
  'P2': 'bg-[rgba(99,179,237,0.15)] text-[rgba(99,179,237,0.95)]',
  'P3': 'bg-[rgba(255,255,255,0.08)] text-[rgba(255,255,255,0.55)]',
  'Urgente': 'bg-[rgba(248,113,113,0.20)] text-[rgba(248,113,113,0.95)]',
  'Haute': 'bg-[rgba(251,191,36,0.15)] text-[rgba(251,191,36,0.95)]',
  'Moyenne': 'bg-[rgba(99,179,237,0.15)] text-[rgba(99,179,237,0.95)]',
  'Basse': 'bg-[rgba(255,255,255,0.08)] text-[rgba(255,255,255,0.55)]',
  // Side projects
  'En réflexion': 'bg-[rgba(167,139,250,0.15)] text-[rgba(167,139,250,0.95)]',
  'À lancer': 'bg-[rgba(251,191,36,0.15)] text-[rgba(251,191,36,0.95)]',
  'En pause': 'bg-[rgba(255,255,255,0.08)] text-[rgba(255,255,255,0.55)]',
}

export function StatusBadge({ status }: { status: string | null }) {
  if (!status) return null
  const colors = statusColors[status] ?? 'bg-[rgba(255,255,255,0.08)] text-[rgba(255,255,255,0.55)]'
  return (
    <span className={`badge-glass border border-[var(--glass-border)] ${colors}`}>
      {status}
    </span>
  )
}
