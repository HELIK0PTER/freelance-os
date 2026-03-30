# 🚀 Plan d'Action : Freelance OS & Ecosystem

## 1. Configuration Initiale & Core Backend

- [x] **Database Refactor** : Mettre à jour le schéma Supabase (SQL) :
  - [x] Ajouter la table `campaigns` (pour le cold outreach).
  - [x] Ajouter la table `collaborations` (pour la cession de devis/projets).
  - [x] Ajouter les champs `bucket` (ideas, active, archived) et `is_saas` à la table `projects`.
  - [x] **Profils Utilisateurs** : Créer la table `public.profiles` et synchroniser avec `auth.users` via trigger.
- [x] **RLS & Security** :
  - [x] Configurer les politiques pour que les clients ne voient que leurs tickets.
  - [x] Créer une fonction PostgreSQL pour vérifier le **quota de 5 tickets max** par email pour les projets SaaS.
- [x] **Types & SDK** : Régénérer les types TypeScript (`pnpm supabase gen types...`).

## 2. Design System : Glassmorphism (Pure Light)

- [x] **Fondations Visuelles** :
  - [x] Créer `src/components/ui/AmbientBackground.tsx` (orbes colorés).
  - [x] Définir les variables CSS de verre (transparence, flou, bordures blanches) dans `globals.css`.
- [x] **Effets Interactifs** :
  - [x] Implémenter le script de tracking de souris pour l'effet `.glass-wet`.
  - [x] Créer la base des **Right Panels** (panels coulissants) avec `framer-motion` pour remplacer les modales admin.

## 3. Module CRM : Acquisition & Rétention

- [x] **Prospection (`/crm/prospection`)** :
  - [x] Vue Kanban pour le suivi des leads (Nouveau, Contacté, Relancé, Gagné).
  - [x] Interface de gestion des **Vagues de campagnes** (Emails/Appels).
  - [x] Action "Convertir en Client" : créer une fiche client et une entreprise automatiquement.
- [x] **Clients & Entreprises (`/crm/clients`, `/crm/entreprises`)** :
  - [x] Annuaire des entreprises (B2B).
  - [x] Fiche client 360° : historique, contacts liés, et projets en cours.

## 4. Module Projets : Gestion par "Buckets"

- [x] **Navigation par État** :
  - [x] **`/projets/idees`** : Dashboard pour les projets personnels et R&D (Bucket: `ideas`).
  - [x] **`/projets/actifs`** : Dashboard pour les projets clients et SaaS live (Bucket: `active`).
  - [x] **`/projets/archives`** : Historique des projets terminés.
- [x] **Gestion Opérationnelle** :
  - [x] Vue détaillée du projet : Kanban de tickets et liste de tâches (tasks).
  - [x] Toggle SaaS : Activer/désactiver la limite de tickets pour ce projet.

## 5. Marketplace & Collaboration

- [x] **Cession de Devis** :
  - [x] Interface permettant de proposer un lead/devis à un autre développeur du réseau.
  - [x] Système d'acceptation et transfert de propriété du projet.
- [x] **Économie Collaborative** :
  - [x] Calcul et affichage de la commission (ex: 10% pour l'apporteur d'affaires).
  - [x] Profils développeurs : affichage du portfolio pour validation avant cession.

## 6. Portail Client (Portal)

- [x] **Authentification** : Finaliser le flux Magic Link (Resend + Supabase Auth).
- [x] **Support & Tickets** :
  - [x] Interface de création de ticket simplifiée.
  - [x] **Contrôle du quota** : Bloquer la création si 5 tickets sont déjà ouverts sur un projet SaaS.
- [x] **Demande de Projet** : Formulaire de brief ("Nouveau Projet") qui injecte un lead dans le CRM admin.

## 7. Finances & Finalisation

- [x] **Dashboard Financier** :
  - [x] Visualisation du CA (Projets vs Abonnements SaaS vs Commissions Marketplace).
  - [x] Suivi des paiements en attente.
- [x] **Automations** :
  - [x] Emails de notification (Nouveau lead, Ticket résolu, Projet cédé).
- [x] **Optimisation** :
  - [x] Ajout des `loading.tsx` avec Skeletons glassmorphism.
  - [x] Revue finale de l'accessibilité et du responsive.
