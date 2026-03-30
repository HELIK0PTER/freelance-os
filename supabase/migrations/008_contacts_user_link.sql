-- ── Migration 008 : Contact ↔ auth.users stable link ────────────────────────
--
-- Problème : les politiques RLS du portail se basent sur l'email du JWT.
-- Si un client change d'email, il perd accès à ses tickets/projets.
--
-- Solution : ajouter un user_id (UUID stable) à contacts.
-- Ce champ est rempli UNE SEULE FOIS lors du premier login, via le callback
-- auth (service role). Les politiques RLS utilisent ensuite user_id en priorité,
-- avec un fallback sur l'email pour la transition.
-- ─────────────────────────────────────────────────────────────────────────────

-- 1. Ajouter la colonne
alter table contacts
  add column if not exists user_id uuid references auth.users(id) on delete set null;

create index if not exists contacts_user_id_idx on contacts(user_id);

-- 2. Supprimer les anciennes politiques portail (basées uniquement sur l'email)
drop policy if exists "Portal: contact sees own tickets"       on tickets;
drop policy if exists "Portal: contact inserts own ticket"     on tickets;
drop policy if exists "Portal: contact sees own projects"      on projects;
drop policy if exists "Portal: contact sees own tasks"         on tasks;
drop policy if exists "Portal: contact sees own finances"      on finances;
drop policy if exists "Portal: contact sees own contact row"   on contacts;

-- 3. Helper : renvoie les IDs de contacts appartenant à l'utilisateur courant.
--    Priorité : user_id (stable après changement email)
--    Fallback : email (pour les contacts pas encore liés à un compte)
create or replace function portal_contact_ids()
returns setof uuid
language sql
security definer
stable
as $$
  select id from contacts
  where user_id = auth.uid()
     or (user_id is null and email = auth.jwt() ->> 'email')
$$;

-- Helper pour les client_ids accessibles
create or replace function portal_client_ids()
returns setof uuid
language sql
security definer
stable
as $$
  select distinct client_id from contacts
  where client_id is not null
    and (
      user_id = auth.uid()
      or (user_id is null and email = auth.jwt() ->> 'email')
    )
$$;

-- 4. Recréer les politiques RLS avec la logique dual (user_id OR email)

-- Contacts : voir sa propre fiche
create policy "Portal: contact sees own contact row"
  on contacts for select
  using (
    user_id = auth.uid()
    or (user_id is null and email = auth.jwt() ->> 'email')
  );

-- Contacts : mettre à jour son propre user_id (nécessaire pour le callback côté client)
create policy "Portal: contact links own user_id"
  on contacts for update
  using (email = auth.jwt() ->> 'email')
  with check (user_id = auth.uid());

-- Tickets : voir ses propres tickets
create policy "Portal: contact sees own tickets"
  on tickets for select
  using (contact_id in (select portal_contact_ids()));

-- Tickets : créer un ticket sur son contact
create policy "Portal: contact inserts own ticket"
  on tickets for insert
  with check (contact_id in (select portal_contact_ids()));

-- Projets : voir les projets de son client
create policy "Portal: contact sees own projects"
  on projects for select
  using (client_id in (select portal_client_ids()));

-- Tasks : voir les tâches de ses projets
create policy "Portal: contact sees own tasks"
  on tasks for select
  using (
    project_id in (
      select id from projects
      where client_id in (select portal_client_ids())
    )
  );

-- Finances : voir les factures de son client
create policy "Portal: contact sees own finances"
  on finances for select
  using (client_id in (select portal_client_ids()));
