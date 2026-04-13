-- Freelance OS — Initial schema
-- All tables from CLAUDE.md spec

-- ── updated_at helper ────────────────────────────────────

create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── Tables ───────────────────────────────────────────────

create table clients (
  id                uuid primary key default gen_random_uuid(),
  name              text not null,
  status            text not null default 'Client Actif'
                      check (status in ('Client Actif', 'Client Inactif', 'Archivé')),
  website           text,
  preferred_network text,
  notes             text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table contacts (
  id         uuid primary key default gen_random_uuid(),
  client_id  uuid references clients(id) on delete cascade,
  name       text not null,
  email      text not null unique,
  phone      text,
  role       text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table projects (
  id           uuid primary key default gen_random_uuid(),
  client_id    uuid references clients(id) on delete cascade,
  name         text not null,
  status       text not null default 'Pourparlers'
                 check (status in ('Pourparlers', 'En cours', 'En pause', 'Terminé', 'Annulé')),
  type         text,
  billing_type text,
  budget       numeric(10,2),
  mvp_date     date,
  mep_date     date,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table tickets (
  id             uuid primary key default gen_random_uuid(),
  contact_id     uuid references contacts(id),
  client_id      uuid references clients(id),
  project_id     uuid references projects(id),
  title          text not null,
  description    text,
  status         text not null default 'Nouveau'
                   check (status in ('Nouveau', 'En cours', 'À tester', 'Terminé', 'Annulé')),
  priority       text not null default 'Moyenne'
                   check (priority in ('Faible', 'Moyenne', 'Haute', 'Urgente')),
  scope          text,
  attachment_url text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table tasks (
  id              uuid primary key default gen_random_uuid(),
  project_id      uuid references projects(id) on delete cascade,
  ticket_id       uuid references tickets(id),
  name            text not null,
  status          text not null default 'Backlog'
                    check (status in ('Backlog', 'En cours', 'À tester', 'Terminé', 'Annulé')),
  priority        text not null default 'Moyenne'
                    check (priority in ('Basse', 'Moyenne', 'Haute', 'Urgente')),
  estimated_hours numeric(5,1),
  real_hours      numeric(5,1),
  deadline        date,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table finances (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id),
  client_id  uuid references clients(id),
  type       text check (type in ('Devis', 'Acompte', 'Facture', 'Avoir')),
  amount     numeric(10,2) not null,
  status     text not null default 'En attente'
               check (status in ('En attente', 'Envoyé', 'Payé', 'En retard', 'Annulé')),
  issued_at  date,
  paid_at    date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table prospects (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  email            text,
  company          text,
  source           text,
  status           text not null default 'Nouveau lead'
                     check (status in (
                       'Nouveau lead', 'Contacté', 'En discussion',
                       'Proposition envoyée', 'Gagné', 'Perdu', 'Sans suite'
                     )),
  estimated_budget text,
  notes            text,
  follow_up_date   date,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table side_projects (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  type           text,
  niche          text,
  context        text,
  idea           text,
  stack          text[],
  business_model text,
  priority       text not null default 'En réflexion'
                   check (priority in ('En réflexion', 'Bientôt', 'En cours', 'Lancé', 'Abandonné')),
  links          jsonb,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table lead_requests (
  id           uuid primary key default gen_random_uuid(),
  contact_name text not null,
  email        text not null,
  company      text,
  project_type text,
  description  text,
  budget_range text,
  timeline     text,
  reference_links text,
  created_at   timestamptz not null default now()
  -- No updated_at: lead_requests are append-only from the portal
);

-- ── updated_at triggers ──────────────────────────────────

create trigger clients_updated_at
  before update on clients
  for each row execute function update_updated_at();

create trigger contacts_updated_at
  before update on contacts
  for each row execute function update_updated_at();

create trigger projects_updated_at
  before update on projects
  for each row execute function update_updated_at();

create trigger tickets_updated_at
  before update on tickets
  for each row execute function update_updated_at();

create trigger tasks_updated_at
  before update on tasks
  for each row execute function update_updated_at();

create trigger finances_updated_at
  before update on finances
  for each row execute function update_updated_at();

create trigger prospects_updated_at
  before update on prospects
  for each row execute function update_updated_at();

create trigger side_projects_updated_at
  before update on side_projects
  for each row execute function update_updated_at();

-- ── Indexes ───────────────────────────────────────────────

-- Contacts lookup by email (portal auth, magic link)
create index idx_contacts_email on contacts(email);
create index idx_contacts_client_id on contacts(client_id);

-- Projects
create index idx_projects_client_id on projects(client_id);
create index idx_projects_status on projects(status);

-- Tickets
create index idx_tickets_project_id on tickets(project_id);
create index idx_tickets_client_id on tickets(client_id);
create index idx_tickets_contact_id on tickets(contact_id);
create index idx_tickets_status on tickets(status);

-- Tasks
create index idx_tasks_project_id on tasks(project_id);
create index idx_tasks_ticket_id on tasks(ticket_id);
create index idx_tasks_status on tasks(status);
create index idx_tasks_deadline on tasks(deadline);

-- Finances
create index idx_finances_client_id on finances(client_id);
create index idx_finances_project_id on finances(project_id);
create index idx_finances_status on finances(status);

-- Prospects
create index idx_prospects_status on prospects(status);
create index idx_prospects_follow_up_date on prospects(follow_up_date);

-- ── Enable RLS on all tables ──────────────────────────────

alter table clients enable row level security;
alter table contacts enable row level security;
alter table projects enable row level security;
alter table tickets enable row level security;
alter table tasks enable row level security;
alter table finances enable row level security;
alter table prospects enable row level security;
alter table side_projects enable row level security;
alter table lead_requests enable row level security;

-- ── Admin policies (full access for authenticated admin) ──

create policy "Admin full access on clients"
  on clients for all
  using (auth.role() = 'authenticated');

create policy "Admin full access on contacts"
  on contacts for all
  using (auth.role() = 'authenticated');

create policy "Admin full access on projects"
  on projects for all
  using (auth.role() = 'authenticated');

create policy "Admin full access on tickets"
  on tickets for all
  using (auth.role() = 'authenticated');

create policy "Admin full access on tasks"
  on tasks for all
  using (auth.role() = 'authenticated');

create policy "Admin full access on finances"
  on finances for all
  using (auth.role() = 'authenticated');

create policy "Admin full access on prospects"
  on prospects for all
  using (auth.role() = 'authenticated');

create policy "Admin full access on side_projects"
  on side_projects for all
  using (auth.role() = 'authenticated');

create policy "Admin full access on lead_requests"
  on lead_requests for all
  using (auth.role() = 'authenticated');

-- ── Portal policies (contacts see only their own data) ────

-- Portal: tickets liés au contact (select + insert)
create policy "Portal: contact sees own tickets"
  on tickets for select
  using (
    contact_id in (
      select id from contacts
      where email = auth.jwt() ->> 'email'
    )
  );

create policy "Portal: contact inserts own ticket"
  on tickets for insert
  with check (
    contact_id in (
      select id from contacts
      where email = auth.jwt() ->> 'email'
    )
  );

-- Portal: projects du client du contact
create policy "Portal: contact sees own projects"
  on projects for select
  using (
    client_id in (
      select client_id from contacts
      where email = auth.jwt() ->> 'email'
    )
  );

-- Portal: tasks liées aux projects du contact
create policy "Portal: contact sees own tasks"
  on tasks for select
  using (
    project_id in (
      select p.id from projects p
      join contacts c on c.client_id = p.client_id
      where c.email = auth.jwt() ->> 'email'
    )
  );

-- Portal: finances liées au client du contact (lecture seule)
create policy "Portal: contact sees own finances"
  on finances for select
  using (
    client_id in (
      select client_id from contacts
      where email = auth.jwt() ->> 'email'
    )
  );

-- Portal: le contact peut voir sa propre fiche
create policy "Portal: contact sees own contact row"
  on contacts for select
  using (email = auth.jwt() ->> 'email');

-- Portal : tout le monde (anon + auth) peut insérer un lead_request
-- (formulaire public /portal/new-project)
create policy "Public: anyone can insert lead_request"
  on lead_requests for insert
  with check (true);

-- Portal : tout le monde peut insérer un prospect via le formulaire public
-- (le prospect est créé automatiquement côté serveur au statut « Nouveau lead »)
create policy "Public: anyone can insert prospect"
  on prospects for insert
  with check (status = 'Nouveau lead');

-- ── Storage — pièces jointes tickets ─────────────────────

insert into storage.buckets (id, name, public)
values ('ticket-attachments', 'ticket-attachments', false);

-- Admin: accès complet au bucket
create policy "Admin full access on ticket-attachments"
  on storage.objects for all
  using (
    bucket_id = 'ticket-attachments'
    and auth.role() = 'authenticated'
  );

-- Portal: upload uniquement dans son propre dossier (email comme prefix)
create policy "Portal: contact uploads own attachments"
  on storage.objects for insert
  with check (
    bucket_id = 'ticket-attachments'
    and (storage.foldername(name))[1] = (auth.jwt() ->> 'email')
  );

create policy "Portal: contact reads own attachments"
  on storage.objects for select
  using (
    bucket_id = 'ticket-attachments'
    and (storage.foldername(name))[1] = (auth.jwt() ->> 'email')
  );

