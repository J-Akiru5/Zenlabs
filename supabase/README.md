# Supabase (production database)

Project ref: `vbxokpohzozlrsrfhzqu`
URL: `https://vbxokpohzozlrsrfhzqu.supabase.co`

| File | Purpose |
| --- | --- |
| `migrations/20261211000000_zenlabs_schema.sql` | Full schema, generated from `db/init` + `db/migrations` |
| `seed.sql` | Content seed, mirrors `db/seed/001_content.sql` |

The migration is **generated** — edit the local files, then run:

```bash
node scripts/build-supabase-migration.mjs
```

## Apply

### Option A — SQL editor (no password needed)

Open the project's SQL editor and run, in order:

1. `migrations/20261211000000_zenlabs_schema.sql`
2. `seed.sql`

### Option B — CLI

```bash
supabase link --project-ref vbxokpohzozlrsrfhzqu   # prompts for the database password
supabase db push
```

The CLI must be logged in to an account that can see the project. The currently
logged-in CLI account does **not** list this project, so either log in as its
owner first or use the SQL editor.

## Connect the app

`lib/db.ts` connects with `DATABASE_URL`. For Vercel (serverless, many short-lived
connections) use the **pooler** string from Dashboard → Connect:

```
postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres
```

For a single long-lived server, the direct host works too:

```
postgresql://postgres:<password>@db.vbxokpohzozlrsrfhzqu.supabase.co:5432/postgres
```

Set it in the Vercel project as `DATABASE_URL` (Production and Preview). Keep
local `.env.local` pointing at `localhost:5432`.

## Row level security

The migration enables RLS on all 13 tables **with no policies**. Supabase exposes
every `public` table through PostgREST, and without RLS the anon key would be able
to read and write the whole database.

The application is unaffected: it connects as the table owner (`postgres`), which
bypasses RLS. `FORCE ROW LEVEL SECURITY` is deliberately not used, because it would
also apply to the owning role and break the app.

If you later use Supabase Auth + `@supabase/supabase-js` from the browser, add
explicit policies for the rows those users should see — do not disable RLS.

## Keys

| Key | Exposure |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public by design; safe in the browser bundle |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only; never `NEXT_PUBLIC_`, never committed |
| Database password | Server-only; lives in the connection string |

The anon key alone cannot run migrations or read tables while RLS is enabled.
