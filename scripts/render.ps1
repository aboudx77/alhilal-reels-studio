param(
    [string]$Composition = "",

    [string]$VideoId = "",

    [string]$OutFile = "final_reel.mp4",

    [int]$StillFrame = 75,

    [switch]$Preview,

    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]]$ExtraArgs
)

$ErrorActionPreference = "Stop"

# دعم صيغة --video-id / --composition / --preview من سطر الأوامر بسلاسة
if ($ExtraArgs) {
    for ($i = 0; $i -lt $ExtraArgs.Count; $i++) {
        $arg = $ExtraArgs[$i]
        if (($arg -eq "--video-id" -or $arg -eq "-VideoId") -and ($i + 1) -lt $ExtraArgs.Count) {
            $VideoId = $ExtraArgs[$i + 1]
            $i++
        } elseif (($arg -eq "--composition" -or $arg -eq "-Composition") -and ($i + 1) -lt $ExtraArgs.Count) {
            $Composition = $ExtraArgs[$i + 1]
            $i++
        } elseif (($arg -eq "--out" -or $arg -eq "-OutFile") -and ($i + 1) -lt $ExtraArgs.Count) {
            $OutFile = $ExtraArgs[$i + 1]
            $i++
        } elseif ($arg -eq "--preview" -or $arg -eq "-Preview") {
            $Preview = $true
        }
    }
}

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path

if ([string]::IsNullOrWhiteSpace($VideoId)) {
    $VideoId = "studio_template"
}

if ([string]::IsNullOrWhiteSpace($Composition)) {
    $RegistryPath = Join-Path $RepoRoot "assets\generated\reels_registry.json"
    if (Test-Path $RegistryPath) {
        $reg = Get-Content $RegistryPath -Raw -Encoding UTF8 | ConvertFrom-Json
        $entry = $reg.reels | Where-Object { $_.videoId -eq $VideoId } | Select-Object -First 1
        if ($entry -and $entry.compositionId) {
            $Composition = $entry.compositionId
        }
    }
    if ([string]::IsNullOrWhiteSpace($Composition)) {
        $Composition = "StudioTemplate"
    }
}

$CacheTmp = Join-Path $RepoRoot ".cache\tmp"
New-Item -ItemType Directory -Force -Path $CacheTmp | Out-Null

$env:TEMP = $CacheTmp
$env:TMP = $CacheTmp
$env:REMOTION_CACHE_DIR = $CacheTmp

# اختيار منفذ حر تلقائياً لتفادي تعارض Remotion الافتراضي (3000) مع أي خادم محلي مثل Next.js
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 0)
$listener.Start()
$FreePort = $listener.LocalEndpoint.Port
$listener.Stop()

$VideoRoot = Join-Path $RepoRoot "assets\generated\$VideoId"

if ($Preview) {
    New-Item -ItemType Directory -Force -Path $VideoRoot | Out-Null
    $TargetMp4 = Join-Path $VideoRoot "preview.mp4"
    Write-Host "Rendering fast half-res preview (540x960) [$Composition] on port $FreePort -> $TargetMp4..." -ForegroundColor Cyan
    npx remotion render $Composition $TargetMp4 --port=$FreePort --scale=0.5 --crf=28 --concurrency=2 --offthreadvideo-cache-size-in-bytes=134217728 --media-cache-size-in-bytes=251658240 --timeout=120000
    if ($LASTEXITCODE -ne 0) {
        exit $LASTEXITCODE
    }
    Write-Host "PREVIEW READY: $TargetMp4" -ForegroundColor Green
    exit 0
}

$OutDir = Join-Path $VideoRoot "video"
$PreviewDir = Join-Path $VideoRoot "previews"
New-Item -ItemType Directory -Force -Path $OutDir, $PreviewDir | Out-Null

$PreviewPng = Join-Path $PreviewDir "preview.png"
Write-Host "Generating preview still for [$Composition] -> $PreviewPng" -ForegroundColor Cyan
npx remotion still $Composition $PreviewPng --port=$FreePort --frame=$StillFrame --timeout=90000
if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}

$TargetMp4 = Join-Path $OutDir $OutFile
Write-Host "Rendering [$Composition] to $TargetMp4 (1080x1920 @ low-mem concurrency=1) on port $FreePort..." -ForegroundColor Yellow
npx remotion render $Composition $TargetMp4 --port=$FreePort --concurrency=1 --offthreadvideo-cache-size-in-bytes=134217728 --media-cache-size-in-bytes=251658240 --offthreadvideo-video-threads=1 --timeout=240000
if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}

Write-Host "DONE: $TargetMp4" -ForegroundColor Green
