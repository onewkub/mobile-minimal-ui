# Builds dist\mobile-minimal-ui-v<version>.zip, the file to attach to a GitHub Release.
$ErrorActionPreference = "Stop"

$repoRoot = $PSScriptRoot
$manifest = Get-Content (Join-Path $repoRoot "mod.json") -Raw | ConvertFrom-Json
$name = $manifest.name

foreach ($file in Get-ChildItem (Join-Path $repoRoot "client") -Filter "*.js" -File) {
    & node --check $file.FullName
    if ($LASTEXITCODE -ne 0) { throw "Syntax check failed for $($file.Name)" }
}

$dist = Join-Path $repoRoot "dist"
$stage = Join-Path $dist "stage"
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }

# The app takes an archive holding exactly one folder, named for the mod.
$modDir = Join-Path $stage $name
New-Item -ItemType Directory -Force -Path $modDir | Out-Null
foreach ($item in "mod.json", "LICENSE", "CHANGELOG.md", "client", "data") {
    Copy-Item (Join-Path $repoRoot $item) -Destination $modDir -Recurse
}

# The repo spells Korean names as CP949 bytes, which a zip can corrupt. The app takes
# "ui" for the interface folder and converts Hangul back when it lays the mod down.
# Hangul as codes so any PowerShell reads this file alike.
$textureDir = Join-Path $modDir "data\texture"
$folders = @(Get-ChildItem $textureDir -Directory)
if ($folders.Count -ne 1) { throw "Expected one folder in data\texture, found $($folders.Count)" }
Rename-Item $folders[0].FullName -NewName "ui"

# Login background tiles: t_<U+BC30 U+ACBD><row>-<column>.bmp
$background = -join [char[]](0xBC30, 0xACBD)
$tiles = @(Get-ChildItem (Join-Path $textureDir "ui") -Filter "t_*-*.bmp")
if ($tiles.Count -ne 12) { throw "Expected 12 login background tiles, found $($tiles.Count)" }
foreach ($tile in $tiles) {
    Rename-Item $tile.FullName -NewName ("t_" + $background + ($tile.Name -replace "^.*?(\d-\d\.bmp)$", '$1'))
}

$zip = Join-Path $dist "$name-v$($manifest.version).zip"
if (Test-Path $zip) { Remove-Item $zip -Force }
Compress-Archive -Path $modDir -DestinationPath $zip
Remove-Item $stage -Recurse -Force

Write-Host "Built $zip"
