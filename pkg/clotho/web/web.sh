#!/usr/bin/env bash
# Prepares a program with Clotho for the browser.
#
#   bash web.sh new NAMESPACE    in the folder of a program: writes surface.blood and the folder web
#   bash web.sh files FOLDER     only fetches the JavaScript of Blood and Clotho into FOLDER, also for an update
#
# This file can be used on its own. It then downloads the rest from the version below.
set -euo pipefail
clotho=v0.1.1
blood=v0.0.30 # the browser files have to come from the same version as the compiler
from_clotho="https://raw.githubusercontent.com/sisekipp/clotho/$clotho/pkg/clotho/web"
from_blood="https://raw.githubusercontent.com/anomalyco/blood/$blood"
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

own() { # a file of Clotho, from next to this script or from GitHub
    if [ -f "$here/clotho.js" ]; then cat "$here/$1"; else curl -fsSL "$from_clotho/$1"; fi
}

files() {
    mkdir -p "$1"
    for name in abi trap host window render editor; do
        curl -fsSL "$from_blood/pkg/ui/web/js/$name.js" -o "$1/$name.js"
    done
    curl -fsSL "$from_blood/pkg/ui/linux/shaders.wgsl.inc" -o "$1/ui.wgsl"
    for name in clotho.js bands.js LICENSE-blood.txt; do own "$name" > "$1/$name"; done
}

new() {
    [ -f package.blood ] || { echo "There is no package.blood here. Go to the folder of your program first." >&2; exit 1; }
    [[ "$1" =~ ^[A-Za-z_][A-Za-z0-9_.]*$ ]] || { echo "This is not a namespace: $1" >&2; exit 1; }
    for file in surface.blood web/index.html; do
        [ ! -e "$file" ] || { echo "$file is there already, so nothing was changed." >&2; exit 1; }
    done
    files web
    own surface.blood.txt | sed "s/@NAME@/$1/g" > surface.blood
    own index.html > web/index.html
    cat <<TEXT
Written: surface.blood and web.

1. Add Blood's part for the browser:
       blood pkg add ui.web --allow-ffi
2. Put this line into package.blood, below deps:
       ffi: Ffi { symbols: ["open_surface", "close_surface", "step_surface", "edit_surface", "read_surface_*"] }
3. Build it, which needs clang and wasm-ld:
       blood build $1 --cdylib --release --target wasm32-unknown-unknown -o web/surface.wasm
4. Serve the folder web, for example with:
       npx serve web
TEXT
}

case "${1:-}" in
    new) new "${2:?the namespace of the program is missing}" ;;
    files) files "${2:?the folder is missing}" ;;
    *) sed -n '2,7s/^# \{0,1\}//p' "${BASH_SOURCE[0]}" >&2; exit 1 ;;
esac
