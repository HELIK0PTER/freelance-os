-- freelances_os: 002_crm_refactor

-- 1. Update Clients table Constraints and Columns
ALTER TABLE clients 
  DROP CONSTRAINT IF EXISTS clients_status_check;

ALTER TABLE clients
  ADD CONSTRAINT clients_status_check 
  CHECK (status IN ('Lead', 'Prospect', 'Client Actif', 'Ancien Client', 'Autre'));

-- Setting existing active clients to 'Client Actif' (they already are if default)
-- But ensuring any 'Client Inactif' maps to 'Ancien Client' for consistency if user wants (optional).
UPDATE clients SET status = 'Ancien Client' WHERE status = 'Client Inactif';
UPDATE clients SET status = 'Ancien Client' WHERE status = 'Archivé';

ALTER TABLE clients
  ADD COLUMN IF NOT EXISTS type text CHECK (type IN ('Agence', 'PME', 'TPE/Startup', 'Freelance', 'Particulier')),
  ADD COLUMN IF NOT EXISTS company_email text,
  ADD COLUMN IF NOT EXISTS communication_link text,
  ADD COLUMN IF NOT EXISTS last_contact_date date;

-- 2. Update Contacts table 
ALTER TABLE contacts
  ADD COLUMN IF NOT EXISTS first_name text,
  ADD COLUMN IF NOT EXISTS last_name text,
  ADD COLUMN IF NOT EXISTS is_portal_linked boolean DEFAULT false;

-- Migrate existing names
UPDATE contacts 
SET 
  first_name = split_part(name, ' ', 1),
  last_name = substr(name, length(split_part(name, ' ', 1)) + 2)
WHERE name IS NOT NULL AND first_name IS NULL;

-- Make first_name not null 
ALTER TABLE contacts ALTER COLUMN first_name SET NOT NULL;

-- We keep `name` as an optional column for backward compatibility or simply as an existing column 
-- so as not to break existing selects until UI is fully migrated. Later we can drop it.
ALTER TABLE contacts ALTER COLUMN name DROP NOT NULL;
