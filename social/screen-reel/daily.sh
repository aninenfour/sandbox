#!/usr/bin/env bash
# Daily Screen Reel (9:16 "filmed dashboard" data Reel) for FB + IG + YouTube Shorts + TikTok.
# Picks today's type from social/trader-data/rota.json (same story as the 18:30 X GIF), fetches fresh data,
# writes the spec + ElevenLabs VO, renders the MP4, commits it to posts/ (public raw URL for Publer) and copies
# everything to /mnt/project-files/fb-reels/<date>/.
# Usage: bash social/screen-reel/daily.sh [type]  -> prints KEY=VALUE lines the scheduled task uses.
set -euo pipefail
REPO=$(cd "$(dirname "$0")/../.." && pwd)
TD=$REPO/social/trader-data; HT=$REPO/hotcoin-tradfi; SR=$REPO/social/screen-reel
DATE=$(TZ=Asia/Shanghai date +%F)
DOW=$(TZ=Asia/Shanghai date +%a | tr 'A-Z' 'a-z')
TYPE=${1:-$(python3 -c "import json;print(json.load(open('$TD/rota.json'))['$DOW'])")}
mkdir -p "$TD/logos" "$TD/out"
run() { python3 "$TD/fetch.py" "$1" >/dev/null && python3 "$TD/sanity.py" "$TD/data/$DATE-$1.json"; }
if ! run "$TYPE"; then echo "WARN=$TYPE failed fetch or sanity, falling back to trending"; TYPE=trending; run trending; fi
cd "$HT"
[ -d node_modules ] || npm ci --no-audit --no-fund >/dev/null 2>&1
if ! python3 scripts/screenreel-build.py "$TD/data/$DATE-$TYPE.json" >&2; then
  # ElevenLabs free tier is 10k characters a month; when it runs out we still post, with subtitles only.
  echo "WARN=voiceover failed (ElevenLabs quota?), rendering a silent subtitled version"
  python3 scripts/screenreel-build.py "$TD/data/$DATE-$TYPE.json" --no-vo >&2
  python3 - <<'PY'
import wave, json
w = json.load(open('src/screenreel/vo.json'))['words']; n = int((w[-1][2] + 2) * 44100)
f = wave.open('public/screenreel/vo.wav', 'wb'); f.setnchannels(1); f.setsampwidth(2); f.setframerate(44100); f.writeframes(b'\0\0' * n); f.close()
PY
  /usr/bin/ffmpeg -v error -y -i public/screenreel/vo.wav -b:a 64k public/screenreel/vo.mp3
fi
OUT=out/screenreel; mkdir -p "$OUT"
npx remotion render src/index.ts ScreenReel-9x16 "$OUT/$DATE-$TYPE.mp4" --codec=h264 --crf=17 --concurrency=4 --log=error
# QA: one frame per sentence into a contact sheet, and a cover from 0.5 s
FR=$(python3 -c "
import json;s=json.load(open('src/screenreel/spec.json'));w=json.load(open('src/screenreel/vo.json'))['words'];i=0;o=[]
for b in s['beats']:
    k=len(b['text'].split());o.append('%.2f'%((w[i][1]+w[i+k-1][2])/2));i+=k
print(' '.join(o))")
rm -rf "$OUT/qa" && mkdir -p "$OUT/qa"; k=0
for t in $FR; do /usr/bin/ffmpeg -v error -y -ss "$t" -i "$OUT/$DATE-$TYPE.mp4" -frames:v 1 -vf scale=360:640 "$OUT/qa/$k.jpg"; k=$((k+1)); done
/usr/bin/ffmpeg -v error -y -pattern_type glob -i "$OUT/qa/*.jpg" -vf "tile=${k}x1" -frames:v 1 "$OUT/$DATE-$TYPE-sheet.jpg"
/usr/bin/ffmpeg -v error -y -ss 0.5 -i "$OUT/$DATE-$TYPE.mp4" -frames:v 1 -q:v 3 "$OUT/$DATE-$TYPE-cover.jpg"
mkdir -p "$SR/posts" && cp "$OUT/$DATE-$TYPE.mp4" "$OUT/$DATE-$TYPE-cover.jpg" "$SR/posts/"
PF=/mnt/project-files/fb-reels/$DATE/
mkdir -p "$PF" && cp "$OUT/$DATE-$TYPE.mp4" "$OUT/$DATE-$TYPE-cover.jpg" "$OUT/$DATE-$TYPE-sheet.jpg" "$OUT/$DATE-$TYPE.md" "$PF"
cd "$REPO"
git add -f "social/screen-reel/posts/$DATE-$TYPE.mp4" "social/screen-reel/posts/$DATE-$TYPE-cover.jpg" "social/trader-data/data/$DATE-$TYPE.json"
git commit -qm "screen-reel: $DATE $TYPE" || true
BR=$(git rev-parse --abbrev-ref HEAD)
for i in 1 2 3 4; do git push -q origin "$BR" && break || sleep $((i * 4)); done
RAW=https://raw.githubusercontent.com/aninenfour/sandbox/$BR/social/screen-reel/posts
echo "DATE=$DATE"; echo "TYPE=$TYPE"
echo "VIDEO_URL=$RAW/$DATE-$TYPE.mp4"; echo "COVER_URL=$RAW/$DATE-$TYPE-cover.jpg"
echo "CAPTIONS=$HT/$OUT/$DATE-$TYPE.md"; echo "SHEET=$HT/$OUT/$DATE-$TYPE-sheet.jpg"
