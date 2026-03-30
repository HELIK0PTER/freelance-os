-- ── Migration 012 : Collaboration Discovery ─────────────────────────────────
-- Enrichit marketplace_offers pour supporter 3 types d'offres (cession,
-- recherche de partenaire, projet collaboratif) et ajoute une table
-- offer_applications pour le système de candidatures.

-- ─── 1. Nouvelles colonnes sur marketplace_offers ────────────────────────────

alter table marketplace_offers
  add column if not exists description text,
  add column if not exists skills_needed text[] default '{}',
  add column if not exists offer_type text default 'cession',
  add column if not exists project_id uuid references projects(id) on delete set null,
  add column if not exists created_by uuid references profiles(id),
  add column if not exists duration_estimate text,
  add column if not exists remote_ok boolean default true;

-- Check constraint sur offer_type (si pas déjà présent)
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'marketplace_offers_offer_type_check'
  ) then
    alter table marketplace_offers
      add constraint marketplace_offers_offer_type_check
      check (offer_type in ('cession', 'recherche_partenaire', 'projet_collaboratif'));
  end if;
end $$;

-- Index pour filtrer par type et par auteur
create index if not exists idx_marketplace_offers_offer_type on marketplace_offers(offer_type);
create index if not exists idx_marketplace_offers_created_by on marketplace_offers(created_by);
create index if not exists idx_marketplace_offers_project_id on marketplace_offers(project_id);

-- ─── 2. Table offer_applications ─────────────────────────────────────────────

create table if not exists offer_applications (
  id          uuid primary key default gen_random_uuid(),
  offer_id    uuid not null references marketplace_offers(id) on delete cascade,
  user_id     uuid not null references profiles(id),
  message     text,
  status      text default 'En attente'
    check (status in ('En attente', 'Acceptée', 'Refusée')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Trigger updated_at
create trigger offer_applications_updated_at
  before update on offer_applications
  for each row execute function update_updated_at();

-- Index
create index if not exists idx_offer_applications_offer_id on offer_applications(offer_id);
create index if not exists idx_offer_applications_user_id on offer_applications(user_id);

-- Contrainte unicité : un user ne peut candidater qu'une fois par offre
alter table offer_applications
  add constraint offer_applications_unique_per_user
  unique (offer_id, user_id);

-- ─── 3. RLS sur offer_applications ───────────────────────────────────────────

alter table offer_applications enable row level security;

-- Tous les utilisateurs authentifiés peuvent voir les candidatures
create policy "Authenticated users can view applications"
  on offer_applications for select
  using (auth.role() = 'authenticated');

-- Un utilisateur peut créer sa propre candidature
create policy "Users can create own applications"
  on offer_applications for insert
  with check (
    auth.role() = 'authenticated'
    and auth.uid() = user_id
  );

-- L'admin ou l'auteur de l'offre peut modifier le statut d'une candidature
create policy "Offer owner or admin can update applications"
  on offer_applications for update
  using (
    auth.role() = 'authenticated'
    and (
      auth.jwt() ->> 'email' = current_setting('app.admin_email', true)
      or exists (
        select 1 from marketplace_offers
        where marketplace_offers.id = offer_applications.offer_id
        and marketplace_offers.created_by = auth.uid()
      )
    )
  );

-- L'utilisateur peut supprimer sa propre candidature (retirer sa candidature)
create policy "Users can delete own applications"
  on offer_applications for delete
  using (
    auth.role() = 'authenticated'
    and auth.uid() = user_id
  );
