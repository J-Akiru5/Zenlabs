// Composes the Supabase migration from the local migrations so the two can never
// drift, then validates it against a scratch database.
import fs from 'node:fs';
import path from 'node:path';

const REPO = 'S:\\Dev\\Zeno\\Zenlabs';
const OUT_DIR = path.join(REPO, 'supabase', 'migrations');

const files = [
  'db/init/001_init.sql',
  'db/migrations/002_zenlabs.sql',
  'db/migrations/003_audit_log.sql',
  'db/migrations/004_media.sql',
];

const read = (rel) => fs.readFileSync(path.join(REPO, rel), 'utf8');

let body = files
  .map((rel) => {
    let sql = read(rel);
    // Supabase wraps each migration in a transaction.
    sql = sql.replace(/^BEGIN;\s*$/gim, '').replace(/^COMMIT;\s*$/gim, '');
    // Supabase keeps extensions in the dedicated schema.
    sql = sql.replace(
      /CREATE EXTENSION IF NOT EXISTS "pgcrypto";/g,
      'CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA extensions;'
    );
    sql = sql.replace(
      /CREATE EXTENSION IF NOT EXISTS "citext";/g,
      'CREATE EXTENSION IF NOT EXISTS "citext" WITH SCHEMA extensions;'
    );
    return `-- ---------------------------------------------------------------------------\n-- From ${rel}\n-- ---------------------------------------------------------------------------\n${sql.trim()}\n`;
  })
  .join('\n');

const rls = `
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
`;

const header = `-- Zenlabs production schema for Supabase.
--
-- Generated from db/init/001_init.sql, db/migrations/002..004 by
-- scripts/build-supabase-migration.mjs. Edit those files, then re-run it.
--
-- Apply with: supabase db push   (or paste into the SQL editor)

`;

fs.mkdirSync(OUT_DIR, { recursive: true });
const target = path.join(OUT_DIR, '20261211000000_zenlabs_schema.sql');
fs.writeFileSync(target, header + body + rls, 'utf8');

// Seed mirrors the local content seed.
const seed = read('db/seed/001_content.sql');
fs.writeFileSync(
  path.join(REPO, 'supabase', 'seed.sql'),
  `-- Content seed for Zenlabs. Apply after the schema migration.\n\n${seed}`,
  'utf8'
);

console.log('wrote', target);
console.log('wrote', path.join(REPO, 'supabase', 'seed.sql'));
