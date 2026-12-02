#!/usr/bin/env bash
# الاستخدام: bash scripts/render.sh [مسار video.json] [اسم الملف الناتج]
set -e
SKILL="$(cd "$(dirname "$0")/.." && pwd)"
DIR="$SKILL/template"
WORK="${WORK_DIR:-$HOME/motion-work}"
DATA="${1:-$DIR/src/video.json}"
OUT="${2:-video.mp4}"

bash "$SKILL/scripts/setup.sh"
cp "$DATA" "$WORK/src/video.json"
python3 "$SKILL/scripts/prepare.py" "$WORK/src/video.json" "$WORK/public"

# استخدم متصفح موجود إذا لقيناه، وإلا Remotion بينزّل واحد لحاله
BROWSER=""
for b in /opt/pw-browsers/chromium_headless_shell-*/chrome-linux/headless_shell \
         "$HOME"/.cache/puppeteer/chrome/*/chrome-linux64/chrome; do
  [ -x "$b" ] && BROWSER="--browser-executable=$b" && break
done

cd "$WORK"
npx remotion still Main "out/preview.png" --frame=45 $BROWSER --timeout=60000 >/dev/null
npx remotion render Main "out/$OUT" $BROWSER --timeout=60000
echo "DONE: $WORK/out/$OUT"
