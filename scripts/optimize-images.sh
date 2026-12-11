#!/usr/bin/env bash
# Convert project screenshots to WebP, resized for their largest on-screen use.
# Requires: cwebp (brew install webp)
#
# Usage: ./scripts/optimize-images.sh
# Output: src/assets/*.webp next to the source PNGs. Commit the .webp files;
# the PNG originals are safe to delete once references are updated.
set -euo pipefail
cd "$(dirname "$0")/.."

# max width 1600px keeps 2x sharpness at the ~800px media plane while staying light.
WIDTH=1600
QUALITY=80

shopt -s nullglob
for src in src/assets/*.png; do
  out="${src%.png}.webp"
  cwebp -quiet -mt -q "$QUALITY" -m 6 -sharp_yuv -resize "$WIDTH" 0 "$src" -o "$out"
  printf '%-42s %8s -> %8s\n' "$(basename "$src")" \
    "$(du -h "$src" | cut -f1)" "$(du -h "$out" | cut -f1)"
done
