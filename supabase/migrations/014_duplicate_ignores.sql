-- Table to store pairs of clients that have been reviewed and marked as "not duplicates"
-- so they are not re-proposed by the duplicate detection algorithm.

create table duplicate_ignores (
  id uuid primary key default gen_random_uuid(),
  client_a_id uuid not null references clients(id) on delete cascade,
  client_b_id uuid not null references clients(id) on delete cascade,
  created_at timestamptz default now(),
  -- Always store the smaller UUID first to avoid inverse duplicates
  constraint duplicate_ignores_unique unique (client_a_id, client_b_id),
  constraint duplicate_ignores_not_self check (client_a_id <> client_b_id)
);

alter table duplicate_ignores enable row level security;

create policy "Authenticated users can manage duplicate_ignores"
  on duplicate_ignores for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
