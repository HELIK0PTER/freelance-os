-- ── Profiles Table (Linked to auth.users) ──────────────────

create table if not exists public.profiles (
  id         uuid references auth.users(id) on delete cascade primary key,
  email      text unique,
  full_name  text,
  avatar_url text,
  role       text not null default 'user' check (role in ('admin', 'user')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── RLS ──────────────────────────────────────────────────

alter table public.profiles enable row level security;

-- Admin policy: If the user is an admin, they have full access.
-- We also check for the hardcoded local admin email for safety during setup.
create policy "Admin full access on profiles"
  on public.profiles for all
  using (
    auth.role() = 'authenticated' 
    and (
      auth.jwt() ->> 'email' = 'admin@freelance-os.local' 
      or (select role from public.profiles where id = auth.uid()) = 'admin'
    )
  );

-- User policy: Users can see and update their own profile.
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- ── Trigger Function: Sync auth.users -> public.profiles ──

-- This function runs with security definer to bypass RLS on the profiles table
-- when a new user is created in the auth schema.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  is_admin boolean;
begin
  -- Set admin role for the known admin email
  if new.email = 'admin@freelance-os.local' then
    is_admin := true;
  else
    is_admin := false;
  end if;

  insert into public.profiles (id, email, full_name, avatar_url, role)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url',
    case when is_admin then 'admin'::text else 'user'::text end
  );
  return new;
end;
$$;

-- ── Triggers ──────────────────────────────────────────────

-- Trigger on auth.users (after insert)
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- updated_at trigger
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function update_updated_at();

-- ── Indexes ───────────────────────────────────────────────

create index idx_profiles_email on public.profiles(email);
create index idx_profiles_role on public.profiles(role);
