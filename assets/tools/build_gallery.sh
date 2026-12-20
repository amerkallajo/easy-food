#!/bin/sh
# Run with ImageMagick 6 and WebP support. Keep the original PNGs for downloads.
set -eu
cd "$(dirname "$0")/../.."
kitchen=easy-food-kitchen-package
out=assets/img/gallery
mkdir -p "$out"
for image in "$kitchen"/visualizations/photoreal-2026-11-16/images/*.png; do
  filename=${image##*/}
  number=${filename%%-*}
  # The new storefront keeps the same scene number as the archived concept.
  if [ "$number" = "05" ]; then image=assets/daylight/window.webp; fi
  convert "$image" -thumbnail 224x -strip -quality 76 "$out/$number-thumb.webp"
  case "$number" in
    06|07|08|10|11) convert "$image" -strip -quality 82 "$out/$number.webp" ;;
  esac
done
for lang in ar en; do
  for image in "$kitchen"/renders/"$lang"/*.png; do
    filename=${image##*/}
    number=${filename%%-*}
    # Keep the text labels legible at high display densities.
    convert "$image" -resize '1600x>' -strip -quality 90 "$out/$number-$lang.webp"
  done
done
