-- ── Migration 018 : Catégories campagne, notes, journal d'actions ────────────

-- 1. Catégorie de campagne (passive / semi-passive / active)
alter table campaigns
  add column if not exists category text
  default 'active'
  check (category in ('passive', 'semi-passive', 'active'));

-- 2. Notes texte libre sur campagne
alter table campaigns
  add column if not exists notes text;

-- 3. Méthode gagnante (rempli quand la campagne est un succès)
alter table campaigns
  add column if not exists success_method text;

-- 4. Table journal d'actions
create table campaign_actions (
  id          uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns(id) on delete cascade,
  content     text not null,
  action_type text default 'note' check (action_type in ('note', 'appel', 'email', 'relance', 'rdv', 'autre')),
  created_at  timestamptz not null default now()
);

create trigger campaign_actions_updated_at
  before update on campaign_actions
  for each row execute function update_updated_at();

alter table campaign_actions enable row level security;

create policy "Admin full access on campaign_actions"
  on campaign_actions for all
  using (auth.role() = 'authenticated');

create index idx_campaign_actions_campaign_id on campaign_actions(campaign_id);
create index idx_campaign_actions_created_at on campaign_actions(created_at desc);

-- 5. Index catégorie
create index if not exists idx_campaigns_category on campaigns(category);
