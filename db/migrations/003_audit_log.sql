-- Audit trail for privileged actions.
--
-- Written by the application (lib/audit.ts), not by triggers, so that the
-- actor, IP, and intent (what changed, from what, to what) are recorded
-- explicitly and audit failures can never roll back a business transaction.

BEGIN;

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

COMMIT;
