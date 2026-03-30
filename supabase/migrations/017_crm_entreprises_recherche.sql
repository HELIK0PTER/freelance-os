-- ── Migration 017 : Entreprises entity + Recherche types + Conversion tracking ──

-- 1. Table entreprises
create table entreprises (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  type       text check (type in ('Agence', 'PME', 'TPE/Startup', 'Freelance', 'Particulier', 'Autre')),
  website    text,
  email      text,
  phone      text,
  address    text,
  siret      text,
  notes      text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger entreprises_updated_at
  before update on entreprises
  for each row execute function update_updated_at();

alter table entreprises enable row level security;

create policy "Admin full access on entreprises"
  on entreprises for all
  using (auth.role() = 'authenticated');

create index idx_entreprises_type on entreprises(type);
create index idx_entreprises_name on entreprises(name);

-- 2. Lier clients aux entreprises
alter table clients
  add column if not exists entreprise_id uuid references entreprises(id) on delete set null;

create index if not exists idx_clients_entreprise_id on clients(entreprise_id);

-- 3. Elargir les types de campagnes (Recherche)
-- Drop old constraint (auto-named campaigns_type_check)
alter table campaigns drop constraint if exists campaigns_type_check;

alter table campaigns
  add constraint campaigns_type_check
  check (type in (
    'cold-email', 'cold-call', 'linkedin', 'malt',
    'reseau-social', 'evenement', 'salon', 'referral',
    'site-web', 'other'
  ));

-- 4. Tracking de conversion prospect -> client
alter table prospects
  add column if not exists converted_to_client_id uuid references clients(id) on delete set null;
