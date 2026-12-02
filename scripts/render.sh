#!/usr/bin/env bash
# الاستخدام: bash scripts/render.sh <CompositionId> <video_id> [اسم الملف الناتج]
set -e
COMPOSITION="${1:-StudioTemplate}"
VIDEO_ID="${2:-video_01}"
OUT="${3:-final_reel.mp4}"

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CACHE_TMP="$REPO_ROOT/.cache/tmp"
mkdir -p "$CACHE_TMP"
export TEMP="$CACHE_TMP"
export TMP="$CACHE_TMP"
export REMOTION_CACHE_DIR="$CACHE_TMP"

OUTDIR="$REPO_ROOT/assets/generated/$VIDEO_ID/video"
PREVIEW_DIR="$REPO_ROOT/assets/generated/$VIDEO_ID/previews"
mkdir -p "$OUTDIR" "$PREVIEW_DIR"

npx remotion still "$COMPOSITION" "$PREVIEW_DIR/preview.png" --frame=30 --timeout=90000
npx remotion render "$COMPOSITION" "$OUTDIR/$OUT" --timeout=120000

echo "DONE: $OUTDIR/$OUT"
