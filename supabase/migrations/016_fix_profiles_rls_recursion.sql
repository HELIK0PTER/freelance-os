-- ── Migration 016 : Fix infinite recursion in profiles RLS ──────────────────
-- La policy "Admin full access on profiles" contenait une sous-requête
-- sur profiles elle-même → récursion infinie (erreur 42P17).
--
-- Correction : lire le rôle depuis app_metadata du JWT au lieu d'interroger
-- la table profiles. Le rôle est embarqué dans le token par seed-users.mjs
-- et le trigger handle_new_user().

-- 1. Supprimer l'ancienne policy récursive
drop policy if exists "Admin full access on profiles" on public.profiles;

-- 2. Créer la nouvelle policy sans récursion
-- On lit directement app_metadata.role depuis le JWT, ce qui ne touche
-- aucune table et ne peut donc pas boucler.
create policy "Admin full access on profiles"
  on public.profiles for all
  using (
    auth.role() = 'authenticated'
    and (
      auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'
    )
  );

-- 3. Ajouter une policy pour les devs : ils peuvent voir tous les profils
-- (nécessaire pour le marketplace / annuaire développeurs)
create policy "Devs can view all profiles"
  on public.profiles for select
  using (
    auth.role() = 'authenticated'
    and auth.jwt() -> 'app_metadata' ->> 'role' = 'dev'
  );
