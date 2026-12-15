#!/usr/bin/env bash
# Copies the designer's 17 classical halftone backgrounds (green set) into assets/gallery/ (gitignored, ~24 MB).
# Source of truth stays social/daily/bg/set/green/ on the What to Watch branch; recolour script: social/daily/bgset.py.
set -euo pipefail
BR=${1:-claude/great-euler-ey4t71}
cd "$(git rev-parse --show-toplevel)"
git fetch --depth=1 origin "$BR"
mkdir -p brand-kit/v2/assets/gallery
for f in $(git ls-tree --name-only FETCH_HEAD social/daily/bg/set/green/); do
  git show "FETCH_HEAD:$f" > "brand-kit/v2/assets/gallery/$(basename "$f")"
done
ls brand-kit/v2/assets/gallery | wc -l
