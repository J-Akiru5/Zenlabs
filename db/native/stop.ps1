# Stops the native (non-Docker) Postgres instance.

$ErrorActionPreference = 'Stop'

$root = 'C:\Users\Lenovo\.zenlabs\pgsql'
$bin  = Join-Path $root 'pgsql\bin'
$data = Join-Path $root 'data'

& (Join-Path $bin 'pg_ctl.exe') status -D $data *> $null
if ($LASTEXITCODE -ne 0) {
  Write-Host 'Postgres is not running.'
  exit 0
}

& (Join-Path $bin 'pg_ctl.exe') stop -D $data -m fast -w
Write-Host 'Postgres stopped.'
