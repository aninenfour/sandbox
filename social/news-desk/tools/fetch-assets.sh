#!/bin/sh
# Re-downloads the source photo, the Capitol drawing and the fonts, then rebuilds the cutout and line art.
# Run from social/news-desk: sh tools/fetch-assets.sh
set -e
mkdir -p assets/src assets/fonts
get() { # $1 = Commons file title, $2 = out path, $3 = width
  q=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$1")
  u=$(curl -s -A "HotcoinStudio/1.0" "https://commons.wikimedia.org/w/api.php?action=query&titles=File:$q&prop=imageinfo&iiprop=url&iiurlwidth=$3&format=json" \
    | python3 -c "import json,sys;p=list(json.load(sys.stdin)['query']['pages'].values())[0]['imageinfo'][0];print(p.get('thumburl') or p['url'])")
  curl -s -A "HotcoinStudio/1.0" -o "$2" "$u"; sleep 1
}
get "Jensen huang stanford 2026-04-30 009.jpg" assets/src/2026-04-30_009.jpg 1600
get "Elevation of dome of U.S. Capitol.jpg" assets/src/dome-elev.jpg 1715
B=https://raw.githubusercontent.com/google/fonts/main/ofl
curl -sfLo assets/fonts/InterTight.ttf "$B/intertight/InterTight%5Bwght%5D.ttf"
curl -sfLo assets/fonts/JetBrainsMono.ttf "$B/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf"
curl -sfLo assets/fonts/InstrumentSerif-Italic.ttf "$B/instrumentserif/InstrumentSerif-Italic.ttf"
swift tools/cutout.swift assets/src/2026-04-30_009.jpg assets/huang-2026-04-30_009.png
python3 tools/lineart.py
# Saylor story
mkdir -p assets/src/saylor
get "Michael Saylor 2022.png" assets/src/saylor/Michael_Saylor_2022.png 1358
swift tools/cutout.swift assets/src/saylor/Michael_Saylor_2022.png assets/saylor-2022.png
get "Bureau of Engraving & Printing. Twelve-ton steel door to vault containing distinctive paper on which U.S. and national bank notes and U.S. bonds are printed, (1914) LCCN2016852683.jpg" assets/src/vault.jpg 2000
python3 tools/lineart.py assets/src/vault.jpg assets/vault-lines.png photo 0.07 0.03 0.95 0.91
