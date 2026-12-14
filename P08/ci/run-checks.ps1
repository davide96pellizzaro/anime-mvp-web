# P08 CI minimale (offline): syntax-check tutti i .js di backend e mobile, poi smoke test backend.
$ErrorActionPreference = 'Stop'
$p08 = Split-Path $PSScriptRoot -Parent
$failed = $false

$roots = @("$p08\backend\src", "$p08\backend\test", "$p08\mobile", "$p08\demo")
foreach ($root in $roots) {
  if (-not (Test-Path $root)) { continue }
  Get-ChildItem -Recurse -Filter *.js $root | ForEach-Object {
    node --check $_.FullName
    if ($LASTEXITCODE -ne 0) { Write-Host "FAIL syntax: $($_.FullName)"; $failed = $true }
  }
}

if ($failed) { Write-Host 'CI FAILED (syntax)'; exit 1 }

node "$p08\backend\test\smoke.js"
if ($LASTEXITCODE -ne 0) { Write-Host 'CI FAILED (smoke)'; exit 1 }

node "$p08\backend\test\e2e-mvp.js"
if ($LASTEXITCODE -ne 0) { Write-Host 'CI FAILED (e2e-mvp)'; exit 1 }

Write-Host 'CI OK'