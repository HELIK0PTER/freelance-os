-- Campaigns
create table campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text check (type in ('cold-email', 'cold-call', 'other')),
  status text default 'Planifiée',
  target_count int,
  wave_number int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Collaborations
create table collaborations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id),
  user_id uuid,
  role text default 'admin',
  commission_rate numeric(5,2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Projects Fields
alter table projects
add column bucket text check (bucket in ('ideas', 'active', 'archived')) default 'ideas',
add column is_saas boolean default false;

-- Triggers for updated_at
create trigger campaigns_updated_at
  before update on campaigns
  for each row execute function update_updated_at();

create trigger collaborations_updated_at
  before update on collaborations
  for each row execute function update_updated_at();

-- RLS Enablement
alter table campaigns enable row level security;
alter table collaborations enable row level security;

-- Admin policies
create policy "Admin full access on campaigns"
  on campaigns for all
  using (auth.role() = 'authenticated');

create policy "Admin full access on collaborations"
  on collaborations for all
  using (auth.role() = 'authenticated');

-- Indexes
create index idx_projects_bucket on projects(bucket);
create index idx_projects_is_saas on projects(is_saas);
create index idx_collaborations_project_id on collaborations(project_id);
