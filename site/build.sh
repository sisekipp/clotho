#!/usr/bin/env bash
# Builds the website into site/dist: the editor of the start page as WebAssembly, and all pages.
# It needs Blood, clang and wasm-ld. To look at it:
#   site/build.sh && python3 -m http.server -d site/dist
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
out=site/dist
rm -rf "$out"
mkdir -p "$out"
bash pkg/clotho/web/web.sh files "$out"
blood build site_live --cdylib --release --target wasm32-unknown-unknown -o "$out/surface.wasm"
blood run site_builder.main -- . "$out"
