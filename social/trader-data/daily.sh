#!/usr/bin/env bash
# Daily 18:30 trader data GIF: pick today's type, fetch, sanity-check, render the animated collage, write captions,
# publish the GIF at a public raw URL (repo is public) and copy everything to the project folder.
# Usage: bash social/trader-data/daily.sh [type]   -> prints KEY=VALUE lines the scheduled task uses for Publer.
set -euo pipefail
cd "$(dirname "$0")"
DATE=$(TZ=Asia/Shanghai date +%F)
DOW=$(TZ=Asia/Shanghai date +%a | tr 'A-Z' 'a-z')
TYPE=${1:-$(python3 -c "import json;print(json.load(open('rota.json'))['$DOW'])")}
run() {
  python3 fetch.py "$1" >/dev/null && python3 sanity.py "data/$DATE-$1.json"
}
if ! run "$TYPE"; then
  echo "WARN=$TYPE failed fetch or sanity, falling back to trending" >&2
  TYPE=trending; run trending
fi
PW_PATH=${PW_PATH:-$(npm root -g)/playwright} node render-anim.mjs "data/$DATE-$TYPE.json" >&2
python3 caption.py "data/$DATE-$TYPE.json" >/dev/null
mkdir -p posts
cp "out/$DATE-$TYPE-anim.gif" "posts/$DATE-$TYPE-anim.gif"
cp "out/$DATE-$TYPE-anim.mp4" "posts/$DATE-$TYPE-anim.mp4"   # Threads takes video, not GIF
OUT=/mnt/project-files/trader-data/$DATE/
mkdir -p "$OUT" && cp "out/$DATE-$TYPE-anim.gif" "out/$DATE-$TYPE-anim.mp4" "out/$DATE-$TYPE.md" "$OUT"
cd ../..
git add -f "social/trader-data/posts/$DATE-$TYPE-anim.gif" "social/trader-data/posts/$DATE-$TYPE-anim.mp4" "social/trader-data/data/$DATE-$TYPE.json"
git commit -qm "trader-data: $DATE $TYPE GIF" || true
BR=$(git rev-parse --abbrev-ref HEAD)
for i in 1 2 3 4; do git push -q origin "$BR" && break || sleep $((i * 4)); done
echo "DATE=$DATE"
echo "TYPE=$TYPE"
echo "GIF_URL=https://raw.githubusercontent.com/aninenfour/sandbox/$BR/social/trader-data/posts/$DATE-$TYPE-anim.gif"
echo "MP4_URL=https://raw.githubusercontent.com/aninenfour/sandbox/$BR/social/trader-data/posts/$DATE-$TYPE-anim.mp4"
echo "CAPTIONS=social/trader-data/out/$DATE-$TYPE.md"
echo "FRAME=social/trader-data/out/$DATE-$TYPE-anim-f0.png"
