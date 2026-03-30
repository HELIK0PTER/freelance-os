-- ── Linking Projects & Collaborations ────────────────────

-- Update projects to include owner and collaborative flag
alter table public.projects
  add column if not exists owner_id uuid references public.profiles(id) on delete set null,
  add column if not exists is_collaborative boolean default false;

-- Link collaborations to profiles (adding FK constraint)
alter table public.collaborations
  add constraint collaborations_user_id_fkey 
    foreign key (user_id) references public.profiles(id) on delete cascade;

-- ── Linking Operational Entities ──────────────────────────

-- Tickets assignee
alter table public.tickets
  add column if not exists assigned_to uuid references public.profiles(id) on delete set null;

-- Tasks assignee
alter table public.tasks
  add column if not exists assigned_to uuid references public.profiles(id) on delete set null;

-- ── SaaS Multi-Admin / Collaboration Logic ────────────────

-- Function to check if a user belongs to a project (owner or collaborator)
create or replace function public.is_project_member(proj_id uuid, user_id uuid)
returns boolean
language plpgsql
security definer set search_path = public
as $$
begin
  return exists (
    select 1 from public.projects 
    where id = proj_id and owner_id = user_id
  ) or exists (
    select 1 from public.collaborations
    where project_id = proj_id and user_id = user_id
  );
end;
$$;

-- ── RLS Policies Updates ──────────────────────────────────

-- Enable RLS on all tables (already enabled, but let's be sure for new logic)
alter table public.projects enable row level security;
alter table public.collaborations enable row level security;

-- 1. Projects Visibility (Collaboration-aware)
-- Admin still has full access (already defined in 001_initial_schema.sql)
-- New policy for collaborators and owners:
create policy "Collaborators and Owners can view project"
  on public.projects for select
  using (
    public.is_project_member(id, auth.uid())
  );

-- 2. Projects Update
create policy "Owners can update their own projects"
  on public.projects for update
  using (owner_id = auth.uid());

-- 3. Tickets Visibility (Collaboration-aware)
create policy "Project members can view tickets"
  on public.tickets for select
  using (
    public.is_project_member(project_id, auth.uid())
  );

-- 4. Tasks Visibility (Collaboration-aware)
create policy "Project members can view tasks"
  on public.tasks for select
  using (
    public.is_project_member(project_id, auth.uid())
  );

-- 5. Collaborations visibility
create policy "Users can see their own collaborations and projects ones"
  on public.collaborations for select
  using (
    user_id = auth.uid() 
    or project_id in (select id from public.projects where owner_id = auth.uid())
  );

-- ── Indexes ───────────────────────────────────────────────

create index idx_projects_owner_id on public.projects(owner_id);
create index idx_projects_is_collaborative on public.projects(is_collaborative);
create index idx_tickets_assigned_to on public.tickets(assigned_to);
create index idx_tasks_assigned_to on public.tasks(assigned_to);
create index idx_collaborations_user_id on public.collaborations(user_id);
