# Starts the native (non-Docker) Postgres instance used when the Docker
# engine is unavailable. See db/README.md.

$ErrorActionPreference = 'Stop'

$root = 'C:\Users\Lenovo\.zenlabs\pgsql'
$bin  = Join-Path $root 'pgsql\bin'
$data = Join-Path $root 'data'
$log  = Join-Path $root 'log\postgres.log'

if (-not (Test-Path (Join-Path $bin 'pg_ctl.exe'))) { throw "pg_ctl not found under $bin" }
if (-not (Test-Path $data)) { throw "Data directory missing: $data" }

& (Join-Path $bin 'pg_ctl.exe') status -D $data *> $null
if ($LASTEXITCODE -eq 0) {
  Write-Host 'Postgres is already running on localhost:5432'
  exit 0
}

New-Item -ItemType Directory -Force -Path (Split-Path $log) | Out-Null
& (Join-Path $bin 'pg_ctl.exe') start -D $data -l $log -w
if ($LASTEXITCODE -ne 0) { throw "pg_ctl start failed. See $log" }

Write-Host 'Postgres started on localhost:5432'
