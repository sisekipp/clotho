#!/usr/bin/env bash
# Builds the browser version into target/web. Serve it with: npx serve target/web
# The host files come from the Blood release that workspace.blood pins.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../../.." && pwd)"
out="${1:-$root/target/web}"
rev=5e39bf1df33b6f948a10ad29dc8060682bf0233d # v0.0.26
raw="https://raw.githubusercontent.com/anomalyco/blood/$rev/pkg/ui"
mkdir -p "$out"
cd "$root"
blood build flow_example_web --cdylib --release --target wasm32-unknown-unknown -o "$out/surface.wasm"
for f in abi trap host window render editor; do
    curl -fsSL "$raw/web/js/$f.js" -o "$out/$f.js"
done
curl -fsSL "$raw/linux/shaders.wgsl.inc" -o "$out/ui.wgsl"
cp "$here/"{index.html,app.js,bands.js,bench.js,LICENSE-blood.txt} "$out/"
echo "built $out"
