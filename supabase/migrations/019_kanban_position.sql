-- Add position column to preserve kanban card order within columns
ALTER TABLE tasks   ADD COLUMN IF NOT EXISTS position integer NOT NULL DEFAULT 0;
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS position integer NOT NULL DEFAULT 0;
