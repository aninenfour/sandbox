#!/bin/bash
# Assemble the meme: kept xQc frames (lime-recoloured, scaled to 1080x1350) + rendered Hotcoin frames + original audio.
# Usage: build.sh <source.mp4> <workDir> <out.mp4>
set -e; SRCV="$1"; W="$2"; OUTV="$3"; HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$W/src" "$W/rc" "$W/ours" "$W/seq"
[ -f "$W/src/000.png" ] || /usr/bin/ffmpeg -loglevel error -y -i "$SRCV" -vsync 0 -start_number 0 "$W/src/%03d.png"
/usr/bin/ffmpeg -loglevel error -y -i "$SRCV" -vn -c:a pcm_s16le "$W/audio.wav"
python3 - "$W" "$HERE" <<'PY'
import sys, subprocess, os
W, HERE = sys.argv[1], sys.argv[2]
for a, b in [(0,11),(46,58),(70,75),(94,99),(106,112),(211,222),(375,380)]:
    for s in range(a, b):
        n = f'{s:03d}'
        if not os.path.exists(f'{W}/rc/{n}.png'):
            subprocess.run(['python3', f'{HERE}/recolor.py', f'{W}/src/{n}.png', f'{W}/rc/{n}.png'], check=True)
PY
PW_PATH=$(npm root -g)/playwright node "$HERE/meme.mjs" "$W/rc" "$W/ours"
python3 - "$W" <<'PY'
import sys, os
from PIL import Image
W = sys.argv[1]; X = [(0,11),(46,58),(70,75),(94,99),(211,222),(375,380)]
for f in range(866):
    s = f // 2; dst = f'{W}/seq/{f:04d}.png'
    if any(a <= s < b for a, b in X):
        Image.open(f'{W}/rc/{s:03d}.png').resize((1080, 1350), Image.LANCZOS).save(dst)
    else:
        os.replace(f'{W}/ours/{f:04d}.png', dst) if os.path.exists(f'{W}/ours/{f:04d}.png') else None
print('seq ok', len(os.listdir(f'{W}/seq')))
PY
/usr/bin/ffmpeg -loglevel error -y -framerate 30 -i "$W/seq/%04d.png" -i "$W/audio.wav" -c:v libx264 -crf 19 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUTV"
echo done "$OUTV"
