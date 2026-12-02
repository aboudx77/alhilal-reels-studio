param(
    [Parameter(Mandatory = $true)]
    [string]$VideoId,

    [string]$SceneName = "main",

    [string]$Composition = "",

    [ValidateSet("draft", "looks", "delivery", "high")]
    [string]$Quality = "delivery",

    [ValidateSet("mp4", "webm")]
    [string]$Format = "mp4"
)

$ErrorActionPreference = "Stop"

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$CacheTmp = Join-Path $RepoRoot ".cache\tmp"
New-Item -ItemType Directory -Force -Path $CacheTmp | Out-Null

$env:TEMP = $CacheTmp
$env:TMP = $CacheTmp
$env:REMOTION_CACHE_DIR = $CacheTmp

$OutDir = Join-Path $RepoRoot "public\reels\$VideoId"
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

$OutFile = Join-Path $OutDir "${SceneName}.${Format}"
$HfArgs = @("hyperframes", "render", (Join-Path $RepoRoot "hyperframes"), "-o", $OutFile, "-f", "30", "-q", $Quality, "--format", $Format)
if ($Composition -ne "") {
    $HfArgs += @("-c", $Composition)
}

Write-Host "Exporting HyperFrames scene [$SceneName] for [$VideoId] (1080x1920 @ 30fps) -> $OutFile" -ForegroundColor Cyan
& npx @HfArgs
if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}

Write-Host "READY FOR REMOTION: staticFile(`"reels/$VideoId/${SceneName}.${Format}`")" -ForegroundColor Green
