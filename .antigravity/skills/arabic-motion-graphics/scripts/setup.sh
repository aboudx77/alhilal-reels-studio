#!/usr/bin/env bash
# بيجهّز مجلد العمل (مجلد السكيل ممكن يكون read-only) وبيحدّث كود القالب كل مرة بدون ما يمسح ملفات المستخدم
set -e
DIR="$(cd "$(dirname "$0")/../template" && pwd)"
WORK="${WORK_DIR:-$HOME/motion-work}"
if [ ! -d "$WORK/node_modules" ]; then
  mkdir -p "$WORK" && cp -r "$DIR/." "$WORK/"
fi
cp -r "$DIR/src/." "$WORK/src/"
mkdir -p "$WORK/editor" && cp -r "$DIR/editor/." "$WORK/editor/"
cp -r "$DIR/public/fonts" "$DIR/public/sfx" "$WORK/public/"
cp "$DIR/package.json" "$WORK/package.json"
if ! cmp -s "$DIR/package.json" "$WORK/.pkg.installed" 2>/dev/null; then
  (cd "$WORK" && npm install --no-audit --no-fund --silent) && cp "$DIR/package.json" "$WORK/.pkg.installed"
fi
