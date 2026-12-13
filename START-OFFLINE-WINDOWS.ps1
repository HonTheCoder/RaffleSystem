# Runs the already-built PULLTHELEVER website without an internet connection.
# Keep this PowerShell window open while using the raffle.
$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $project
if (!(Test-Path (Join-Path $project 'dist\index.html'))) {
    throw 'Production files missing. Run npm run build once first (after dependencies are installed).'
}
if (!(Test-Path (Join-Path $project 'node_modules\.bin\vite.cmd'))) {
    throw 'Node dependencies missing. Run npm ci once while online, then you can use this offline.'
}
Write-Host 'PULLTHELEVER offline server' -ForegroundColor Green
Write-Host 'Open http://localhost:5173 (same origin as your existing dev data).' -ForegroundColor Cyan
Write-Host 'Press Ctrl+C to stop the offline server.' -ForegroundColor Yellow
& npm run preview -- --host localhost --port 5173 --strictPort
if ($LASTEXITCODE -ne 0) { throw 'Offline server failed. Check whether port 5173 is already in use.' }
