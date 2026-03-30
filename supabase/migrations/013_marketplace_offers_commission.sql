-- ── Migration 013 : Add commission_rate to marketplace_offers ────────────────
-- Store commission directly on the offer so it's visible in listings without
-- needing to cross-reference collaborations.

ALTER TABLE marketplace_offers
  ADD COLUMN IF NOT EXISTS commission_rate numeric(5,2);
