-- Zenlabs local development schema bootstrap.
--
-- This runs ONCE, only when the Postgres data volume is empty
-- (first `docker compose up`, or after `docker compose down -v`).
-- It is development-only: the seeded password below must never exist in a
-- hosted or production database.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";  -- gen_salt() / crypt() for password hashing
CREATE EXTENSION IF NOT EXISTS "citext";    -- case-insensitive email columns

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
    CREATE TYPE app_role AS ENUM ('owner', 'admin', 'member');
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS app_user (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         citext NOT NULL UNIQUE,
  password_hash text NOT NULL,
  full_name     text,
  role          app_role NOT NULL DEFAULT 'member',
  is_active     boolean NOT NULL DEFAULT true,
  last_login_at timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE app_user IS 'Application accounts. password_hash is bcrypt (pgcrypto crypt).';

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS app_user_set_updated_at ON app_user;
CREATE TRIGGER app_user_set_updated_at
  BEFORE UPDATE ON app_user
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- Development admin account.
--   email:    admin@zenlabs.me
--   password: password123
INSERT INTO app_user (email, password_hash, full_name, role)
VALUES (
  'admin@zenlabs.me',
  crypt('password123', gen_salt('bf', 12)),
  'Zenlabs Admin',
  'owner'
)
ON CONFLICT (email) DO NOTHING;
