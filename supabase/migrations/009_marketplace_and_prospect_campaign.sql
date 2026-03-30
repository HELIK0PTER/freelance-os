-- ── Migration 009 : Marketplace offers + campaign_id sur prospects ───────────

-- 1. Table marketplace_offers (référencée dans le code mais jamais migrée)
create table if not exists marketplace_offers (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  budget_range text,
  status       text default 'Disponible',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger marketplace_offers_updated_at
  before update on marketplace_offers
  for each row execute function update_updated_at();

alter table marketplace_offers enable row level security;

create policy "Admin full access on marketplace_offers"
  on marketplace_offers for all
  using (
    auth.role() = 'authenticated'
    and auth.jwt() ->> 'email' = current_setting('app.admin_email', true)
  );

-- 2. Lier prospects aux campagnes (spec AGENTS.md)
alter table prospects
  add column if not exists campaign_id uuid references campaigns(id) on delete set null;

create index if not exists idx_prospects_campaign_id on prospects(campaign_id);

-- 3. Lier prospects aux projets convertis (spec AGENTS.md)
alter table prospects
  add column if not exists converted_to_project_id uuid references projects(id) on delete set null;
