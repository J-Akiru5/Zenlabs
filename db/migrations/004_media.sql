-- Image assets stored in Postgres.
--
-- Serverless hosts expose a read-only filesystem, so uploads cannot be written
-- to public/. The bytes live here instead and are served by GET /api/media/:id.
-- The checksum index is UNIQUE: identical uploads are deduplicated, and two
-- concurrent submissions of the same file cannot create duplicate rows.

BEGIN;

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

COMMIT;
