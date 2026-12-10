$ErrorActionPreference = "Stop"
$project = "D:\3DRaffleWebsite"
$zip = Join-Path $env:USERPROFILE "Downloads\FAIRDRAW-V2-DevHon-Patch.zip"
$temp = Join-Path $env:TEMP "fairdraw-v2-install"
$backup = Join-Path (Split-Path $project -Parent) ("FAIRDRAW-V2-Backup-" + (Get-Date -Format "yyyyMMdd-HHmmss"))
if (!(Test-Path $zip)) { throw "Download the V2 ZIP into Downloads first." }
if (!(Test-Path (Join-Path $project "package.json"))) { throw "FAIRDRAW project not found." }
if (Test-Path $temp) { Remove-Item $temp -Recurse -Force }
Expand-Archive -LiteralPath $zip -DestinationPath $temp
$source = Join-Path $temp "FAIRDRAW"
$files = @("src\App.tsx", "src\styles.css", "src\components\RaffleSphere.tsx", "src\lib\raffle.ts", "package.json", "README-V2.md")
foreach ($file in $files) { if (!(Test-Path (Join-Path $source $file))) { throw "Missing patch file: $file" } }
New-Item -ItemType Directory -Path $backup -Force | Out-Null
foreach ($file in $files) {
  $dest = Join-Path $project $file
  if (Test-Path $dest) {
    $old = Join-Path $backup $file
    New-Item -ItemType Directory -Path (Split-Path $old -Parent) -Force | Out-Null
    Copy-Item -LiteralPath $dest -Destination $old
  }
  New-Item -ItemType Directory -Path (Split-Path $dest -Parent) -Force | Out-Null
  Copy-Item -LiteralPath (Join-Path $source $file) -Destination $dest -Force
}
Set-Location $project
Write-Host "V2 patch applied. Backup: $backup" -ForegroundColor Green
npm install
if ($LASTEXITCODE -ne 0) { throw "npm install failed" }
npm run test
if ($LASTEXITCODE -ne 0) { throw "Tests failed" }
npm run build
if ($LASTEXITCODE -ne 0) { throw "Build failed" }
Write-Host "V2 ready! Run npm run dev" -ForegroundColor Green
