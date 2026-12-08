# Stops pgAdmin 4.

$venv = 'C:\Users\Lenovo\.zenlabs\pgadmin-venv'

$running = Get-CimInstance Win32_Process -Filter "Name = 'python.exe'" |
  Where-Object { $_.ExecutablePath -like "$venv*" }

if (-not $running) {
  Write-Host 'pgAdmin is not running.'
  exit 0
}

foreach ($p in $running) {
  Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue
  Write-Host "Stopped pgAdmin process $($p.ProcessId)"
}
