$ErrorActionPreference = 'Stop'
$source = Split-Path -Parent $MyInvocation.MyCommand.Path
$destination = 'D:\FAIRDRAW-V10-Test'
if (Test-Path $destination) { throw "Destination already exists: $destination. No files were changed." }
New-Item -ItemType Directory -Path $destination | Out-Null
Copy-Item -Path (Join-Path $source '*') -Destination $destination -Recurse -Force
Set-Location $destination
npm install
if ($LASTEXITCODE -ne 0) { throw 'npm install failed' }
npm run test
if ($LASTEXITCODE -ne 0) { throw 'Tests failed' }
npm run build
if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
Write-Host 'FAIRDRAW V10 installed and verified. Run npm run dev.' -ForegroundColor Green
