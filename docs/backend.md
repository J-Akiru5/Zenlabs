# Zenlabs backend

Next.js App Router route handlers talking to the local Postgres instance through
`node-postgres`. No ORM; SQL lives next to the route that owns it.

## Layout

| Path | Purpose |
| --- | --- |
| `lib/db.ts` | Connection pool and `query()` helper |
| `lib/auth.ts` | Password verification, sessions, cookie token hashing |
| `lib/api.ts` | JSON errors, rate limiting, input coercion, auth lookup |
| `app/api/**/route.ts` | HTTP endpoints |

## Environment

`DATABASE_URL` must be set (see `.env.local`):

```
DATABASE_URL="postgresql://zenlabs:zenlabs_dev_pw@localhost:5432/zenlabs"
```

`pg` is listed in `serverExternalPackages` in `next.config.ts` because its dynamic
requires cannot be bundled.

## Endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | public | Liveness + database check |
| GET | `/api/ventures` | public | Published ventures; `?kind=venture\|platform` |
| GET | `/api/insights` | public | Published insights, newest first |
| POST | `/api/consultations` | public | Submit the consultation form |
| GET | `/api/consultations` | admin | Lead queue; `?status=&limit=&offset=` |
| POST | `/api/admin/login` | public | Email + password → session cookie |
| POST | `/api/admin/logout` | admin | Destroy the session |
| GET | `/api/admin/me` | admin | Current user |
| GET | `/api/admin/audit` | admin | Audit trail; `?action=&entity=&limit=&offset=` |
| GET | `/api/admin/content/:entity` | admin | List content records |
| POST | `/api/admin/content/:entity` | admin | Create a content record |
| GET | `/api/admin/content/:entity/:id` | admin | Read one record |
| PATCH | `/api/admin/content/:entity/:id` | admin | Update supplied fields |
| DELETE | `/api/admin/content/:entity/:id` | admin | Delete a record |
| POST | `/api/admin/media` | admin | Upload an image (`multipart/form-data`, field `file`) |
| GET | `/api/media/:id` | public | Serve an uploaded image |

## Public content

`app/page.tsx` and `app/platform/page.tsx` are async server components that read from
Postgres through `lib/content-query.ts` (server-only) and pass plain props into the
section components, which keep their static constants as defaults.

Every accessor is wrapped in `withFallback`: if the database is unreachable, or a
table is empty, the section renders the constants from `lib/zenlabs-data.ts` and
logs one warning. A production build therefore never fails because Postgres is
down, and an unseeded database renders the original site instead of blank sections.

Pages set `revalidate = 300`, and every content mutation additionally calls
`revalidatePath('/')` and `revalidatePath('/platform')`, so an admin edit publishes
immediately.

## Media

Uploads are stored in Postgres (`media.data` as `bytea`) rather than on disk, because
serverless hosts have a read-only filesystem and this needs no extra service. Swap
`lib/media.ts` for object storage later without changing the content schema: fields
store a URL, and `/api/media/:id` is just that URL's origin today.

| Rule | Behaviour |
| --- | --- |
| Allowed types | PNG, JPEG, WebP, AVIF, GIF — confirmed by magic bytes, not the client MIME |
| Rejected | SVG (`415`) because it can carry scripts; anything non-image (`415`); > 5 MB (`413`) |
| Dedupe | SHA-256 checksum with a unique index returns the existing row |
| Serving | `Cache-Control: public, max-age=31536000, immutable` + `X-Content-Type-Options: nosniff` |
| Filenames | reduced to `[a-z0-9._-]`, capped at 120 chars |

Images are public assets: `GET /api/media/:id` requires no session, while uploads do.

## Settings

`lib/settings-schema.ts` is the registry (same pattern as content): groups of typed
fields with defaults. Values are stored one JSON object per key in `site_setting`,
merged over the defaults on read, so a missing key or an unreachable database falls
back to the built-in values.

| Group | Fields |
| --- | --- |
| `contact` | `email` (required), `city`, `responseHours`, `phone` |

The public pages read the contact group and pass it to the consultation form, which
uses it for the mailto link, the confirmation copy ("our studio in <city> … within
<responseHours>"), and the organisation placeholder. Changing a setting calls
`revalidatePath` for both public pages.

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/admin/settings/:key` | admin | Read a group, merged with defaults |
| PUT | `/api/admin/settings/:key` | admin | Validate, upsert, audit, revalidate |
| POST | `/api/admin/password` | admin | Change password; optionally revoke other sessions |

Password changes verify the current password against the bcrypt hash, require at
least 10 characters, reject reuse, and optionally delete every session except the
current one. Audit actions: `settings.updated` (with a changed-field diff),
`admin.password.changed` (with `revokedSessions`), and
`admin.password.change_failed`.

## Content CRUD

`lib/content-schema.ts` is the single registry describing every editable entity:
table, ordering, and field definitions (type, required, max length, select
options). It has no dependencies, so the same file feeds the server (SQL and
validation) and the client (form rendering).

Editable entities: `ventures`, `insights`, `case-studies`, `academy-tracks`,
`partners`, `impact-metrics`.

Table and column names are interpolated into SQL, so they are taken **only** from
the registry and guarded by an identifier regex in `lib/content-store.ts`. Values
always go through `$n` parameters. `validateInput` enforces required fields, max
lengths, select options, and date format, returning `422` with per-field errors.

A duplicate slug returns `409`. Updates compute a field-level before/after diff
for the audit trail.
| PATCH | `/api/admin/consultations/:id` | admin | Set `status` (`new`, `contacted`, `qualified`, `archived`) |

## Admin UI

| Route | Purpose |
| --- | --- |
| `/admin/login` | Sign-in form (redirects to `/admin` when already signed in) |
| `/admin` | Consultation queue with inline status changes |
| `/admin/audit` | Latest 150 audit events |

The `(dashboard)` route group holds the guarded layout: it reads the session
cookie server-side and redirects unauthenticated visitors to `/admin/login`.
Pages query Postgres directly through `lib/db`; only mutations go through the API.
There is no middleware because the guard needs database access, which the Edge
runtime cannot provide.

## Audit trail

`audit_log` is append-only and written by `lib/audit.ts`:

| Action | Entity | Metadata |
| --- | --- | --- |
| `admin.login` | `admin_session` | — |
| `admin.login.failed` | `app_user` | `reason` |
| `admin.logout` | `admin_session` | — |
| `consultation.created` | `consultation` | `variant`, `topic`, `source` |
| `consultation.status.changed` | `consultation` | `from`, `to` |
| `content.created` | entity key | `label` |
| `content.updated` | entity key | `label`, `changed` (field → from/to) |
| `content.deleted` | entity key | `label` |
| `media.uploaded` | `media` | `filename`, `mime`, `size` |
| `settings.updated` | `site_setting:<key>` | `changed` (field → from/to) |
| `admin.password.changed` | `app_user` | `revokedSessions` |
| `admin.password.change_failed` | `app_user` | `reason` |

Design notes: the actor's email is denormalised so the trail survives account
deletion, and `recordAudit` swallows its own errors — an unavailable audit table
must never fail a login or a lead update. If auditing ever becomes
compliance-critical, move it to a durable queue rather than making it
transactional.

### POST /api/consultations

```json
{
  "name": "Maria Santos",
  "email": "maria@example.ph",
  "organization": "Panay Retail Group",
  "topic": "automation",
  "message": "Need help with multi-branch inventory reconciliation.",
  "variant": "corporate"
}
```

`201` returns `{ ok, id, createdAt }`. Validation failures return `422` with a
per-field `details` object, which the form renders inline. `message` is required
for `variant: "corporate"` and optional for `"platform"`.

Guards: a hidden `website` field acts as a honeypot (silently accepted), and the
endpoint is rate limited to 5 submissions per IP per 10 minutes in-process.

## Auth model

- Passwords are bcrypt hashes created by `pgcrypto`; login verifies with
  `password_hash = crypt($2, password_hash)`, so the plaintext never leaves Postgres
  and no password library is needed in Node.
- A successful login issues a 32-byte random token. Only its SHA-256 hash is stored
  in `admin_session`; the raw token lives in an `httpOnly`, `sameSite=lax` cookie
  named `zenlabs_session`, valid for 7 days.
- `secure` is enabled automatically when `NODE_ENV=production`.
- Expired sessions are purged on login and ignored on every lookup.

Admin account for development: `admin@zenlabs.me` / `password123`, role `owner`.

## Database

```powershell
# schema (001 is applied by db/init on first boot; 002 is the app schema)
psql -h 127.0.0.1 -U zenlabs -d zenlabs -v ON_ERROR_STOP=1 -f db/migrations/002_zenlabs.sql

# content seed mirrored from lib/zenlabs-data.ts
psql -h 127.0.0.1 -U zenlabs -d zenlabs -v ON_ERROR_STOP=1 -f db/seed/001_content.sql
```

Both files are re-runnable: the migration uses `IF NOT EXISTS`, the seed uses
`ON CONFLICT DO NOTHING`, so local edits are never overwritten.

## Not done yet

The marketing pages still import their content from `lib/zenlabs-data.ts`. The API
serves the same rows from Postgres, so switching a section over is a component
change, not a data change. `hub` and `site_setting` exist for the Bulig dashboard
and global settings but are not yet seeded or exposed.
