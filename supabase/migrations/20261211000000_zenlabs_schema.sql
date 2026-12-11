-- Zenlabs production schema for Supabase.
--
-- Generated from db/init/001_init.sql, db/migrations/002..004 by
-- scripts/build-supabase-migration.mjs. Edit those files, then re-run it.
--
-- Apply with: supabase db push   (or paste into the SQL editor)

-- ---------------------------------------------------------------------------
-- From db/init/001_init.sql
-- ---------------------------------------------------------------------------
-- Zenlabs local development schema bootstrap.
--
-- This runs ONCE, only when the Postgres data volume is empty
-- (first `docker compose up`, or after `docker compose down -v`).
-- It is development-only: the seeded password below must never exist in a
-- hosted or production database.

CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA extensions;  -- gen_salt() / crypt() for password hashing
CREATE EXTENSION IF NOT EXISTS "citext" WITH SCHEMA extensions;    -- case-insensitive email columns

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

-- ---------------------------------------------------------------------------
-- From db/migrations/002_zenlabs.sql
-- ---------------------------------------------------------------------------
-- Zenlabs schema: content, leads, and admin sessions.
--
-- Applied after 001_init.sql, which provides pgcrypto/citext and app_user.
-- Safe to run more than once.


-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'venture_kind') THEN
    CREATE TYPE venture_kind AS ENUM ('venture', 'platform');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'consultation_status') THEN
    CREATE TYPE consultation_status AS ENUM ('new', 'contacted', 'qualified', 'archived');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'contact_variant') THEN
    CREATE TYPE contact_variant AS ENUM ('corporate', 'platform');
  END IF;
END
$$;

-- ---------------------------------------------------------------------------
-- Content
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS venture (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            text NOT NULL UNIQUE,
  name            text NOT NULL,
  kind            venture_kind NOT NULL DEFAULT 'venture',
  category        text,
  stage           text,
  summary         text,
  detail          text,
  metric          text,
  cta_label       text,
  image_url       text,
  fallback_image  text,
  icon            text,
  sort_order      integer NOT NULL DEFAULT 0,
  is_published    boolean NOT NULL DEFAULT true,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS venture_kind_sort_idx ON venture (kind, sort_order);

CREATE TABLE IF NOT EXISTS insight (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug          text NOT NULL UNIQUE,
  category      text,
  read_time     text,
  title         text NOT NULL,
  summary       text,
  outcome       text,
  topic         text,
  body          text,
  published_at  timestamptz,
  is_published  boolean NOT NULL DEFAULT true,
  sort_order    integer NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS insight_published_idx ON insight (is_published, published_at DESC);

CREATE TABLE IF NOT EXISTS case_study (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        text NOT NULL UNIQUE,
  sector      text,
  title       text NOT NULL,
  challenge   text,
  solution    text,
  outcome     text,
  sort_order  integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS academy_track (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         text NOT NULL UNIQUE,
  title        text NOT NULL,
  description  text,
  sort_order   integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS partner (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        text NOT NULL UNIQUE,
  name        text NOT NULL,
  subtitle    text,
  logo_url    text,
  sort_order  integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS impact_metric (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label       text NOT NULL,
  value       text NOT NULL,
  sort_order  integer NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS impact_metric_label_uniq ON impact_metric (label);

-- Bulig.ai hub telemetry. Kept in jsonb so the dashboard payload can evolve
-- without a migration per field.
CREATE TABLE IF NOT EXISTS hub (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug          text NOT NULL UNIQUE,
  name          text NOT NULL,
  region_label  text,
  telemetry     jsonb NOT NULL DEFAULT '{}'::jsonb,
  sort_order    integer NOT NULL DEFAULT 0,
  is_published  boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS site_setting (
  key         text PRIMARY KEY,
  value       jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Leads
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS consultation (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text NOT NULL,
  email         citext NOT NULL,
  organization  text,
  topic         text,
  focus_track   text,
  message       text,
  variant       contact_variant NOT NULL DEFAULT 'corporate',
  status        consultation_status NOT NULL DEFAULT 'new',
  source        text,
  ip            inet,
  user_agent    text,
  handled_at    timestamptz,
  handled_by    uuid REFERENCES app_user (id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS consultation_queue_idx
  ON consultation (status, created_at DESC);

CREATE INDEX IF NOT EXISTS consultation_email_idx ON consultation (email, created_at DESC);

-- ---------------------------------------------------------------------------
-- Admin sessions
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS admin_session (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES app_user (id) ON DELETE CASCADE,
  token_hash    text NOT NULL UNIQUE,
  ip            inet,
  user_agent    text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  last_seen_at  timestamptz NOT NULL DEFAULT now(),
  expires_at    timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS admin_session_expires_idx ON admin_session (expires_at);
CREATE INDEX IF NOT EXISTS admin_session_user_idx ON admin_session (user_id);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'venture', 'insight', 'case_study', 'academy_track', 'partner',
    'impact_metric', 'hub', 'consultation'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I ON %I', t || '_set_updated_at', t);
    EXECUTE format(
      'CREATE TRIGGER %I BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()',
      t || '_set_updated_at', t
    );
  END LOOP;
END
$$;

-- ---------------------------------------------------------------------------
-- From db/migrations/003_audit_log.sql
-- ---------------------------------------------------------------------------
-- Audit trail for privileged actions.
--
-- Written by the application (lib/audit.ts), not by triggers, so that the
-- actor, IP, and intent (what changed, from what, to what) are recorded
-- explicitly and audit failures can never roll back a business transaction.


CREATE TABLE IF NOT EXISTS audit_log (
  id          bigserial PRIMARY KEY,
  actor_id    uuid REFERENCES app_user (id) ON DELETE SET NULL,
  -- Denormalised so the trail survives account deletion.
  actor_email text,
  action      text NOT NULL,
  entity      text NOT NULL,
  entity_id   text,
  metadata    jsonb NOT NULL DEFAULT '{}'::jsonb,
  ip          inet,
  user_agent  text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS audit_log_created_idx ON audit_log (created_at DESC);
CREATE INDEX IF NOT EXISTS audit_log_actor_idx ON audit_log (actor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS audit_log_entity_idx ON audit_log (entity, entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS audit_log_action_idx ON audit_log (action, created_at DESC);

COMMENT ON TABLE audit_log IS
  'Append-only record of privileged actions. Never updated or deleted by the app.';

-- Defence in depth: the application only ever inserts.
REVOKE UPDATE, DELETE ON audit_log FROM PUBLIC;

-- ---------------------------------------------------------------------------
-- From db/migrations/004_media.sql
-- ---------------------------------------------------------------------------
-- Image assets stored in Postgres.
--
-- Serverless hosts expose a read-only filesystem, so uploads cannot be written
-- to public/. The bytes live here instead and are served by GET /api/media/:id.
-- The checksum index is UNIQUE: identical uploads are deduplicated, and two
-- concurrent submissions of the same file cannot create duplicate rows.


CREATE TABLE IF NOT EXISTS media (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  filename    text NOT NULL,
  mime        text NOT NULL,
  size_bytes  integer NOT NULL,
  checksum    text NOT NULL,
  data        bytea NOT NULL,
  uploaded_by uuid REFERENCES app_user (id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Dedupe key: one row per distinct image payload.
CREATE UNIQUE INDEX IF NOT EXISTS media_checksum_idx ON media (checksum);
CREATE INDEX IF NOT EXISTS media_created_idx ON media (created_at DESC);

COMMENT ON TABLE media IS
  'Binary image assets served by GET /api/media/:id. Checksum is unique for dedupe.';

-- ---------------------------------------------------------------------------
-- Row level security
--
-- The Next.js server connects as the database owner (postgres) and therefore
-- bypasses RLS. The anon/authenticated keys are used only by client SDKs, which
-- must not reach these tables directly, so RLS is enabled with no policies:
-- every request through PostgREST is denied.
--
-- FORCE ROW LEVEL SECURITY is intentionally NOT used, because it would also
-- apply to the owning role and break the application.
-- ---------------------------------------------------------------------------

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'app_user', 'admin_session', 'consultation', 'venture', 'insight',
    'case_study', 'academy_track', 'partner', 'impact_metric', 'hub',
    'site_setting', 'audit_log', 'media'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
  END LOOP;
END
$$;
