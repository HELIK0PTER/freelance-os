export const TYPE_TO_SOURCE: Record<string, string> = {
  'cold-email':    'Cold Email',
  'cold-call':     'Cold Call',
  'linkedin':      'LinkedIn',
  'malt':          'Malt',
  'reseau-social': 'Réseau perso',
  'evenement':     'Événement',
  'salon':         'Salon',
  'referral':      'Cooptation',
  'site-web':      'Site web',
  'other':         'Autre',
}

export const CATEGORIES: Record<string, { label: string; color: string; dot: string; description: string }> = {
  passive:        { label: 'Passive',       color: 'rgba(99,179,237,0.12)',  dot: 'bg-blue-400',  description: 'Les gens viennent à vous' },
  'semi-passive': { label: 'Semi-passive',  color: 'rgba(251,191,36,0.12)', dot: 'bg-amber-400', description: 'Publications et contenu attractif' },
  active:         { label: 'Pro-active',    color: 'rgba(248,113,113,0.12)',dot: 'bg-red-400',   description: 'Prospection directe' },
}

export const CATEGORY_ORDER = ['active', 'semi-passive', 'passive'] as const

export const ACTION_TYPES = [
  { value: 'note',    label: 'Note' },
  { value: 'appel',   label: 'Appel' },
  { value: 'email',   label: 'Email envoyé' },
  { value: 'relance', label: 'Relance' },
  { value: 'rdv',     label: 'Rendez-vous' },
  { value: 'autre',   label: 'Autre' },
]

export const STATUSES = [
  'Nouveau lead',
  'Contacté',
  'En discussion',
  'Proposition envoyée',
  'Gagné',
  'Perdu',
  'Sans suite',
]

export const SOURCES = [
  'LinkedIn', 'Malt', 'Cooptation', 'Site web',
  'Cold Email', 'Cold Call', 'Événement', 'Salon',
  'Réseau perso', 'Autre',
]
