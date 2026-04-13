export type { Database } from '@/lib/supabase/types'

// Status enums (French)
export type ClientStatus = 'Client Actif' | 'Client Inactif' | 'Prospect'
export type ProjectStatus = 'Pourparlers' | 'En cours' | 'Livré' | 'Annulé'
export type TicketStatus = 'Nouveau' | 'En cours' | 'À tester' | 'Terminé' | 'Annulé'
export type TaskStatus = 'Backlog' | 'En cours' | 'À tester' | 'Terminé'
export type TaskPriority = 'Basse' | 'Moyenne' | 'Haute' | 'Urgente'
export type FinanceStatus = 'En attente' | 'Payé' | 'En retard'
export type ProspectStatus =
  | 'Nouveau lead'
  | 'Contacté'
  | 'Qualifié'
  | 'Proposition'
  | 'Gagné'
  | 'Perdu'
export type SideProjectPriority = 'En réflexion' | 'À lancer' | 'En cours' | 'En pause'
