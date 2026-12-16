#!/usr/bin/env bash
# Copies the designer's classical halftone backgrounds (green set) into social/weekly-drop/assets/gallery/ (gitignored).
# Source of truth: social/daily/bg/set/green/ on the What to Watch branch.
set -euo pipefail
BR=${1:-claude/great-euler-ey4t71}
cd "$(git rev-parse --show-toplevel)"
git fetch --depth=1 origin "$BR"
mkdir -p social/weekly-drop/assets/gallery
for f in $(git ls-tree --name-only FETCH_HEAD social/daily/bg/set/green/); do
  git show "FETCH_HEAD:$f" > "social/weekly-drop/assets/gallery/$(basename "$f")"
done
ls social/weekly-drop/assets/gallery | wc -l
