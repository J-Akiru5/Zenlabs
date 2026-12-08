# Starts pgAdmin 4 in server mode (email + password login).

$ErrorActionPreference = 'Stop'

$venv = 'C:\Users\Lenovo\.zenlabs\pgadmin-venv'
$data = 'C:\Users\Lenovo\.zenlabs\pgadmin-data'

if (-not (Test-Path (Join-Path $venv 'Scripts\pgadmin4.exe'))) {
  throw "pgAdmin is not installed in $venv"
}

$running = Get-CimInstance Win32_Process -Filter "Name = 'python.exe'" |
  Where-Object { $_.ExecutablePath -like "$venv*" }
if ($running) {
  Write-Host 'pgAdmin is already running on http://127.0.0.1:5050'
  exit 0
}

New-Item -ItemType Directory -Force -Path $data | Out-Null

$env:PGADMIN_SETUP_EMAIL = 'admin@zenlabs.me'
$env:PGADMIN_SETUP_PASSWORD = 'password123'

Start-Process -FilePath (Join-Path $venv 'Scripts\pgadmin4.exe') -WindowStyle Hidden `
  -RedirectStandardOutput (Join-Path $data 'stdout.log') `
  -RedirectStandardError (Join-Path $data 'stderr.log')

Write-Host 'pgAdmin starting on http://127.0.0.1:5050 (admin@zenlabs.me)'
