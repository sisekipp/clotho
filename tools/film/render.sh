#!/usr/bin/env bash
# Renders the film in a Bloodshot checkout and writes the three files the README uses.
# With `post` as second argument it writes the tall cut for posting instead.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
media="$here/../../docs/media"
studio="$(cd "${1:?usage: render.sh BLOODSHOT_CHECKOUT [post]}" && pwd)"
work="$studio/target/clotho-film"
film="$studio/src/examples/flagship/clotho"
mkdir -p "$media" "$work" "$film"
python3 "$here/assets.py" "$here/../../docs/assets/banner-dark.svg" "$here/fonts/JetBrainsMono.ttf" "$work"
cp "$here/clotho.blood" "$film/main.blood"
cp "$work/strand.blood" "$work/graph.blood" "$film/"
cd "$studio"
./scripts/bloodshot build clotho
if [ "${2:-}" = post ]; then
    ./target/clotho -o target/clotho-post.mp4 --backend ffmpeg --loop --set post=true
    cp target/clotho-post.mp4 "$here/"
    exit
fi
./target/clotho -o target/clotho.mp4 --backend ffmpeg --loop
cp target/clotho.mp4 "$media/clotho.mp4"
# GitHub plays images by itself, but not videos.
ffmpeg -v error -y -i "$media/clotho.mp4" -an -vf "fps=30,scale=1280:-2:flags=lanczos" \
    -c:v libwebp_anim -quality 70 -compression_level 6 -loop 0 "$media/clotho.webp"
ffmpeg -v error -y -i "$media/clotho.mp4" -frames:v 1 -vf "scale=1720:-2:flags=lanczos" -quality 90 "$media/clotho-still.webp"
