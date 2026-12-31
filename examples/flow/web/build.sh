#!/usr/bin/env bash
# Builds the browser version into target/web. Serve it with: npx serve target/web
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../../.." && pwd)"
out="${1:-$root/target/web}"
bash "$root/pkg/clotho/web/web.sh" files "$out"
cp "$here/"{index.html,app.js,bench.js} "$out/"
cd "$root"
blood build flow_example_web --cdylib --release --target wasm32-unknown-unknown -o "$out/surface.wasm"
echo "built $out"
