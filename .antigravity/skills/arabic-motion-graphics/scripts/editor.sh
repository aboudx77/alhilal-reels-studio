#!/usr/bin/env bash
# يبني لوحة التحكم لفيديو: ملف HTML واحد فيه معاينة حية + تعديل كل شي + صوت
# الاستخدام: bash scripts/editor.sh <مسار video.json> [اسم.html]
set -e
SKILL="$(cd "$(dirname "$0")/.." && pwd)"
WORK="${WORK_DIR:-$HOME/motion-work}"
DATA="${1:-$SKILL/template/src/video.json}"
OUT="${2:-editor.html}"
bash "$SKILL/scripts/setup.sh"
cp "$DATA" "$WORK/out.editor.json"
python3 "$SKILL/scripts/prepare.py" "$WORK/out.editor.json" "$WORK/public"
cd "$WORK" && node editor/build.mjs out.editor.json "out/$OUT"
