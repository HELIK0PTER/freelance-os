-- ── Migration 011 : Fix marketplace_offers RLS policy ────────────────────────
-- The original policy used current_setting('app.admin_email') which is never
-- set, causing all inserts to be rejected. Align with the rest of the schema
-- by allowing any authenticated user.

drop policy if exists "Admin full access on marketplace_offers" on marketplace_offers;

create policy "Admin full access on marketplace_offers"
  on marketplace_offers for all
  using (auth.role() = 'authenticated');
