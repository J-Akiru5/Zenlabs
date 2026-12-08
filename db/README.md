# Local database

Two interchangeable backends. The **native** one is active; the **Docker** one is
kept for machines where the Docker engine works.

| | Native (active) | Docker |
| --- | --- | --- |
| Postgres | `localhost:5432` | `localhost:54322` |
| Start | `db\native\start.ps1` | `docker compose up -d` |
| Admin UI | `db\native\pgadmin-start.ps1` → port 5050 | `docker compose up -d` → port 5050 |
| Credentials | `zenlabs` / `zenlabs_dev_pw` | same |

Both apply the same schema from `db/init/001_init.sql`, so they produce an identical
database. Only run one at a time if you point the app at the same port.

## Credentials

| What | Value |
| --- | --- |
| Postgres role | `zenlabs` / `zenlabs_dev_pw` |
| Database | `zenlabs` |
| pgAdmin login | `admin@zenlabs.me` / `password123` |
| App admin account | `admin@zenlabs.me` / `password123` (role `owner` in `app_user`) |

`DATABASE_URL`:

```
postgresql://zenlabs:zenlabs_dev_pw@localhost:5432/zenlabs
```

Never reuse these dev credentials outside local development.

## Native backend

Installed outside the repo so it never lands in Git:

| Path | Contents |
| --- | --- |
| `C:\Users\Lenovo\.zenlabs\pgsql\pgsql` | PostgreSQL 17.12 binaries (EDB zip, no installer) |
| `C:\Users\Lenovo\.zenlabs\pgsql\data` | Cluster data directory |
| `C:\Users\Lenovo\.zenlabs\pgsql\log\postgres.log` | Server log |

```powershell
.\db\native\start.ps1   # pg_ctl start
.\db\native\stop.ps1    # pg_ctl stop
```

Reset the database completely:

```powershell
.\db\native\stop.ps1
Remove-Item "C:\Users\Lenovo\.zenlabs\pgsql\data" -Recurse -Force
& "C:\Users\Lenovo\.zenlabs\pgsql\pgsql\bin\initdb.exe" -D "C:\Users\Lenovo\.zenlabs\pgsql\data" -U zenlabs -E UTF8 --locale=C -A scram-sha-256
# then re-apply db\init\001_init.sql
```

There is no Windows service and nothing auto-starts: the instance runs only while
`start.ps1` has been run in this session. That is deliberate — it needs no admin
rights and leaves no system state behind.

## pgAdmin

Runs from its own virtualenv so it cannot disturb the global Python install.

| Path | Contents |
| --- | --- |
| `C:\Users\Lenovo\.zenlabs\pgadmin-venv` | pgAdmin 4.8.14 + dependencies |
| `C:\Users\Lenovo\.zenlabs\pgadmin-data` | pgAdmin config DB, sessions, logs |

```powershell
.\db\native\pgadmin-start.ps1   # http://127.0.0.1:5050
.\db\native\pgadmin-stop.ps1
```

Login with `admin@zenlabs.me` / `password123`. Add a server once:

- Host `127.0.0.1`, port `5432`
- User `zenlabs`, password `zenlabs_dev_pw`, database `zenlabs`

**Why 8.14 and not 9.x:** the `pgadmin4` 9.x wheel on PyPI ships without the built
frontend assets (`pgadmin/static/js/generated/*.js`), so the page loads with empty
JS bundles and renders blank. 8.14 includes them. If pgAdmin is ever upgraded, verify
`vendor.react.js` still exists in the wheel before trusting it.

## Docker backend

```bash
docker compose up -d     # Postgres on 54322, pgAdmin on 5050
docker compose down      # keeps data
docker compose down -v   # wipes data, re-runs db/init on next boot
```

The pgAdmin container is pinned to `dpage/pgadmin4:8`; `:latest` was a Python 3.15
build that hung during init and left a dirty SQLite journal.

### Recovery: Docker engine wedged

If Docker commands hang or report `Docker Desktop is unable to start`, the WSL2 VM
is stuck holding `ext4.vhdx`. `wsl --shutdown` needs an elevated shell and may itself
hang; the only reliable fix is a reboot. This is exactly why the native backend
exists.

## Schema

`db/init/001_init.sql` runs **once**, only against an empty data volume:

- `pgcrypto` (bcrypt via `crypt` / `gen_salt`) and `citext`
- `app_role` enum: `owner`, `admin`, `member`
- `app_user` table with an `updated_at` trigger
- the development admin account

Editing the file does nothing to an existing database. Re-bootstrap, or apply the
change by hand.
