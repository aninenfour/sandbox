#!/bin/bash
# Cuts the real public-domain clips into 30fps 1080x1350 JPEG frames for meme.mjs.
# Usage: extract-clips.sh <stockDir with lady.ogv-derived mp4s + nyc.ogv> <outDir>
set -e; S="$1"; O="$2"; mkdir -p "$O"
cut () { mkdir -p "$O/$1"; rm -f "$O/$1"/*.jpg; /usr/bin/ffmpeg -loglevel error -y -ss "$3" -i "$S/$2" -frames:v "$4" -vf "fps=30,scale=1080:1350:force_original_aspect_ratio=increase,crop=1080:1350" -q:v 3 "$O/$1/%03d.jpg"; }
cut walk nyc.ogv 612.6 24
cut canyon nyc.ogv 150.0 24
cut canyon2 nyc.ogv 186.0 24
cut hats nyc.ogv 606.5 14
cut huddle huddle.mp4 0.6 18
cut facade facade.mp4 1.2 16
cut floor2 floor2.mp4 0.5 28
cut bw bw.mp4 1.0 18
echo clips ok
