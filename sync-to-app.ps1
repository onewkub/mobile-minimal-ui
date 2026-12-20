$ErrorActionPreference = "Stop"

$repoRoot = $PSScriptRoot
$clientDir = Join-Path $repoRoot "client"
$modJson = Join-Path $repoRoot "mod.json"
$dataDir = Join-Path $repoRoot "data"

$appState = Join-Path $env:APPDATA "Ragnarok Offline\state"
$modDest = Join-Path $appState "mods\moba-minimal-ui"
$modClientDest = Join-Path $modDest "client"
$pluginDest = Join-Path $appState "assets\plugins\moba-minimal-ui"

$jsFiles = Get-ChildItem -Path $clientDir -Filter "*.js" -File
if ($jsFiles.Count -eq 0) {
    throw "No .js files found in $clientDir"
}

Write-Host "Checking JS syntax..."
foreach ($file in $jsFiles) {
    & node --check $file.FullName
    if ($LASTEXITCODE -ne 0) {
        throw "Syntax check failed for $($file.Name)"
    }
}

New-Item -ItemType Directory -Force -Path $modClientDest | Out-Null
New-Item -ItemType Directory -Force -Path $pluginDest | Out-Null

if (Test-Path $modJson) {
    Copy-Item -Path $modJson -Destination (Join-Path $modDest "mod.json") -Force
}

Copy-Item -Path (Join-Path $clientDir "*") -Destination $modClientDest -Recurse -Force
Copy-Item -Path (Join-Path $clientDir "*") -Destination $pluginDest -Recurse -Force

# Login and loading screen art. A data/ layer only takes effect from the mod folder.
Copy-Item -Path $dataDir -Destination $modDest -Recurse -Force

Write-Host "Synced $($jsFiles.Count) JS files to:"
Write-Host "  1) $modClientDest"
Write-Host "  2) $pluginDest"
Write-Host "Synced screen art to:"
Write-Host "  $(Join-Path $modDest 'data')"
Write-Host ""
Write-Host "Next: Click 'Apply & restart' in the Ragnarok Offline desktop app."
