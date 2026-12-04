#!/bin/sh
# Uploads one card to the Publer media library and prints the JSON reply (id + path = public CDN URL).
#   sh tools/publer-upload.sh stories/<slug>/out/portrait.png
# Needs PUBLER_API_KEY (scope: media) in the environment, never in the repo. Workspace id comes from config.json.
set -e
cd "$(dirname "$0")/.."
[ -n "$PUBLER_API_KEY" ] || { echo "NO_PUBLER_API_KEY" >&2; exit 3; }
src="$1"
jpg="${src%.png}.jpg"
# X takes up to 5 MB: the 2x render becomes a 1080x1350 JPEG.
python3 -c "from PIL import Image; Image.open('$src').convert('RGB').resize((1080,1350), Image.LANCZOS).save('$jpg', quality=92, optimize=True)"
ws=$(python3 -c "import json; print(json.load(open('config.json'))['publer_workspace_id'])")
curl -sS -X POST "https://app.publer.com/api/v1/media" \
  -H "Authorization: Bearer-API $PUBLER_API_KEY" \
  -H "Publer-Workspace-Id: $ws" \
  -F "file=@$jpg;type=application/octet-stream" \
  -F "in_library=true"
echo
