-- ── Migration 010 : Fix is_project_member() parameter shadowing ──────────────
--
-- Bug : le paramètre `user_id` masquait la colonne `collaborations.user_id`,
-- causant une erreur d'ambiguïté PL/pgSQL. Résultat : les politiques RLS
-- de migration 006 (projects, tickets, tasks) échouaient silencieusement,
-- rendant ces tables invisibles.
--
-- Fix : DROP CASCADE la fonction (supprime les policies dépendantes),
-- recréer la fonction avec paramètre renommé, puis recréer les policies.
-- ─────────────────────────────────────────────────────────────────────────────

-- 1. Drop la fonction + les 3 policies qui en dépendent
drop function if exists public.is_project_member(uuid, uuid) cascade;

-- 2. Recréer la fonction avec le paramètre renommé
create or replace function public.is_project_member(proj_id uuid, p_user_id uuid)
returns boolean
language plpgsql
security definer set search_path = public
as $$
begin
  return exists (
    select 1 from public.projects
    where id = proj_id and owner_id = p_user_id
  ) or exists (
    select 1 from public.collaborations c
    where c.project_id = proj_id and c.user_id = p_user_id
  );
end;
$$;

-- 3. Recréer les 3 policies supprimées par le CASCADE
create policy "Collaborators and Owners can view project"
  on public.projects for select
  using (public.is_project_member(id, auth.uid()));

create policy "Project members can view tickets"
  on public.tickets for select
  using (public.is_project_member(project_id, auth.uid()));

create policy "Project members can view tasks"
  on public.tasks for select
  using (public.is_project_member(project_id, auth.uid()));
