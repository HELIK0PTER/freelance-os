# Plan d'Action - Freelance OS

Ce document sert de feuille de route pour l'implémentation complète du projet. Chaque tâche peut être cochée au fur et à mesure de son avancement.

## 1. Configuration Initiale et Base de Données
- [ ] Vérifier la configuration de Supabase et les variables d'environnement (`.env.local`).
- [ ] Exécuter et valider les migrations de la base de données (`001_initial_schema.sql`, `002_crm_refactor.sql`).
- [ ] Mettre en place et vérifier les politiques RLS (Row Level Security) pour sécuriser l'accès aux tables.
- [ ] Générer ou mettre à jour les types TypeScript de Supabase (`lib/supabase/types.ts`).

## 2. Authentification et Middleware
- [ ] Configurer le `middleware.ts` pour protéger les routes `(admin)` et `(portal)`.
- [ ] Finaliser la page de connexion (`/login/page.tsx`).
- [ ] Gérer la redirection post-connexion (vers `/dashboard` ou `/portal/dashboard` selon le rôle de l'utilisateur).
- [ ] Finaliser l'intégration du composant `AuthButton.tsx`.

## 3. Dashboard Admin - Core CRM
- [ ] Implémenter la vue principale du Dashboard Admin (`/dashboard`).
- [ ] **Clients & Contacts**
  - [ ] Compléter et lier `client-form-panel.tsx` avec `actions/clients.ts`.
  - [ ] Compléter et lier `contact-form-panel.tsx` avec `actions/contacts.ts`.
  - [ ] Implémenter la vue détaillée d'un client (`/crm/clients/[id]/page.tsx`).
- [ ] **Projets**
  - [ ] Compléter `project-form-panel.tsx` et le lier aux Server Actions.
  - [ ] Implémenter la liste complète des projets et la vue détaillée d'un projet (`/projects/[id]/page.tsx`).
- [ ] **Tâches**
  - [ ] Finaliser `task-form-dialog.tsx`.
  - [ ] Développer l'interface de gestion des tâches (Kanban ou vue liste) dans `/tasks/page.tsx`.
- [ ] **Finances**
  - [ ] Finaliser `finance-form-dialog.tsx`.
  - [ ] Mettre en place la logique de liaison des finances aux projets/clients (devis, factures).
- [ ] **Prospection, Tickets & Side Projects**
  - [ ] Finaliser `prospect-form-dialog.tsx`.
  - [ ] Finaliser `ticket-form-dialog.tsx`.
  - [ ] Développer la section des projets annexes (`/side-projects`).

## 4. Portail Client
- [ ] Restreindre et sécuriser le layout du portail (`(portal)/layout.tsx`) pour les utilisateurs clients uniquement.
- [ ] Créer la vue globale pour le client (`/portal/dashboard/page.tsx`).
- [ ] Permettre au client de consulter ses projets (`/portal/projects/page.tsx`).
- [ ] Mettre en place le formulaire de demande de nouveau projet (`/portal/new-project/page.tsx`).
- [ ] Compléter le système de tickets pour le support client (`/portal/tickets` et `/portal/tickets/[id]`).

## 5. UI / UX et Composants Shadcn
- [ ] Connecter le système de notifications (Toasts) avec les retours des Server Actions via `hooks/use-toast.ts`.
- [ ] Harmoniser le design global avec Tailwind CSS (couleurs, espacements).
- [ ] Intégrer les états de chargement (fichiers `loading.tsx` ou composants Skeleton) pour une meilleure UX.
- [ ] Gérer les affichages d'erreurs (fichiers `error.tsx` ou Empty States).

## 6. Tests, Revue et Déploiement
- [ ] Tester les Server Actions principales.
- [ ] S'assurer que le code respecte les standards (Linting, TypeScript sans erreurs).
- [ ] (Optionnel) Nettoyer les fichiers de tests/brouillons et optimiser pour le déploiement de production.
