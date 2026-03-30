-- ── Extended Profiles Links for SaaS ──────────────────────

-- Campaigns: Track who created the outreach campaign
alter table public.campaigns
  add column if not exists created_by uuid references public.profiles(id) on delete set null;

-- Finances: Track who issued the document and who receives the commission (for marketplace/ceded projects)
alter table public.finances
  add column if not exists issued_by uuid references public.profiles(id) on delete set null,
  add column if not exists commission_receiver_id uuid references public.profiles(id) on delete set null,
  add column if not exists commission_fee numeric(10,2); -- Flat fee or calculated part

-- Side Projects: Track ownership of internal R&D / SaaS ideas
alter table public.side_projects
  add column if not exists owner_id uuid references public.profiles(id) on delete set null;

-- ── RLS Policies Updates ──────────────────────────────────

-- 1. Campaigns
create policy "Creators can view their own campaigns"
  on public.campaigns for select
  using (created_by = auth.uid());

-- 2. Finances (Visibility for commissions)
create policy "Commission receivers can view relevant finance records"
  on public.finances for select
  using (commission_receiver_id = auth.uid());

-- 3. Side Projects
create policy "Owners can view and manage their side projects"
  on public.side_projects for all
  using (owner_id = auth.uid());

-- ── Indexes ───────────────────────────────────────────────

create index idx_campaigns_created_by on public.campaigns(created_by);
create index idx_finances_issued_by on public.finances(issued_by);
create index idx_finances_commission_receiver on public.finances(commission_receiver_id);
create index idx_side_projects_owner_id on public.side_projects(owner_id);
