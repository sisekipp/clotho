#!/usr/bin/env bash
# Adds Clotho to an empty project from GitHub, as a user would, and compiles the first example with it.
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
blood pkg add "github:$repo" --rev "$commit" --path pkg/clotho
blood pkg add "github:$repo" --rev "$commit" --path pkg/clotho_core
sed 's/^namespace hello_example/namespace editor/' "$root/examples/hello/main.blood" > main.blood
blood check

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
