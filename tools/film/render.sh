#!/usr/bin/env bash
# Renders the film in a Bloodshot checkout and writes the three files the README uses.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
media="$here/../../docs/media"
studio="${1:?usage: render.sh BLOODSHOT_CHECKOUT}"
work="$studio/target/clotho-film"
film="$studio/src/examples/flagship/clotho"
mkdir -p "$media" "$work" "$film"
python3 "$here/assets.py" "$here/../../docs/assets/banner-dark.svg" "$here/fonts/JetBrainsMono.ttf" "$work"
cp "$here/clotho.blood" "$film/main.blood"
cp "$work/strand.blood" "$film/"
(cd "$studio" && ./scripts/bloodshot build clotho && ./target/clotho -o target/clotho.mp4 --backend ffmpeg --loop)
cp "$studio/target/clotho.mp4" "$media/clotho.mp4"
# GitHub plays images by itself, but not videos.
ffmpeg -v error -y -i "$media/clotho.mp4" -an -vf "fps=30,scale=1280:-2:flags=lanczos" \
    -c:v libwebp_anim -quality 70 -compression_level 6 -loop 0 "$media/clotho.webp"
ffmpeg -v error -y -i "$media/clotho.mp4" -frames:v 1 -vf "scale=1720:-2:flags=lanczos" -quality 90 "$media/clotho-still.webp"
