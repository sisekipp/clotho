#!/usr/bin/env bash
# Adds Clotho to an empty project from GitHub, as a user would, and builds the first example with it, for
# the browser into target/first. Then does the same with the graph alone, without a canvas.
# Usage: tests/install.sh COMMIT [OWNER/REPOSITORY]
set -euo pipefail
commit="$1" repo="${2:-sisekipp/clotho}"
root="$(cd "$(dirname "$0")/.." && pwd)"
version="$(sed -n 's/.*toolchain: "\(.*\)".*/\1/p' "$root/workspace.blood")"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

cd "$work"
blood new editor
cd editor
blood toolchain use "$version"
blood pkg add ui --allow-ffi --allow-callback blood_ui_live_relayout_cb
blood pkg add "github:$repo" --rev "$commit" --path pkg/clotho --allow-ffi
blood pkg add "github:$repo" --rev "$commit" --path pkg/clotho_core
sed 's/^namespace hello_example/namespace editor/' "$root/examples/hello/main.blood" > main.blood
blood check

bash "$root/pkg/clotho/web/web.sh" new editor
blood pkg add ui.web --allow-ffi
# The line that web.sh asks for.
sed -i '$ s/^}$/    ffi: Ffi { symbols: ["open_surface", "close_surface", "step_surface", "edit_surface", "read_surface_*"] }\n}/' package.blood
blood build editor --cdylib --release --target wasm32-unknown-unknown -o web/surface.wasm
rm -rf "$root/target/first"
mkdir -p "$root/target"
cp -r web "$root/target/first"

cd "$work"
blood new graph
cd graph
blood toolchain use "$version"
blood pkg add "github:$repo" --rev "$commit" --path pkg/clotho_core
cat > main.blood <<'CODE'
namespace graph

pub fn main() -> i32 {
    let e = clotho_core.Editor.new<str, ()>()
    e.nodes().len().to_i32()
}
CODE
blood check
! grep -q '"ui"' package.lock
echo "ok: Clotho $commit can be installed"
