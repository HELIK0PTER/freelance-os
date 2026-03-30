-- ── Migration 015 : Rôle Développeur (dev) ──────────────────────────────────
-- Ajoute le rôle 'dev' pour les développeurs freelances collaborateurs
-- du marketplace. Ils accèdent au dashboard /developper/ mais ne sont pas
-- l'admin principal.

-- 1. Supprimer l'ancienne contrainte CHECK et en créer une nouvelle
alter table public.profiles
  drop constraint if exists profiles_role_check;

alter table public.profiles
  add constraint profiles_role_check
    check (role in ('admin', 'dev', 'user'));

-- 2. Mettre à jour le trigger handle_new_user pour gérer le rôle dev
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  user_role text;
begin
  -- Déterminer le rôle selon l'email ou app_metadata
  if new.email = 'admin@freelance-os.local' then
    user_role := 'admin';
  elsif new.raw_app_meta_data->>'role' = 'dev' then
    user_role := 'dev';
  elsif new.raw_app_meta_data->>'role' = 'admin' then
    user_role := 'admin';
  else
    user_role := 'user';
  end if;

  insert into public.profiles (id, email, full_name, avatar_url, role)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url',
    user_role
  );
  return new;
end;
$$;

-- 3. RLS : les devs peuvent voir les offres marketplace et candidater
-- (déjà couvert par les policies "authenticated" existantes)

-- 4. RLS : les devs peuvent voir/modifier leur propre profil
-- (déjà couvert par "Users can view/update their own profile")
