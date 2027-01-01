#!/usr/bin/env bash
# Opens the example as a window on Linux, on a virtual X11 screen with a software renderer, drags a node and
# looks whether the picture shows it. Needs Xvfb, xdotool, ImageMagick and what Blood's `ui` needs on Linux.
# Usage: tests/window.sh [FOLDER FOR PICTURES]
set -euo pipefail
cd "$(dirname "$0")/.."
out="${1:-target/window}"
mkdir -p "$out"
blood build flow_example_desktop.main -o "$out/flow"

export DISPLAY="${WINDOW_DISPLAY:-:77}" LIBGL_ALWAYS_SOFTWARE=1
unset WAYLAND_DISPLAY
Xvfb "$DISPLAY" -screen 0 1280x800x24 > /dev/null 2>&1 &
screen=$!
trap 'kill $app $screen 2> /dev/null || true' EXIT
app=""
sleep 1
"$out/flow" > "$out/flow.log" 2>&1 &
app=$!

picture() { import -window root "$out/$1.png"; }
# The number of colors where the node "Number 2" is at the start, and where it goes.
colors() { convert "$out/$1.png" -crop "$2" +repage -format '%k' info:; }
at=210x94+218+110 to=210x94+218+470

for _ in $(seq 60); do
    kill -0 $app || { cat "$out/flow.log"; echo "the program has ended"; exit 1; }
    picture start
    [ "$(colors start $at)" -gt 20 ] && break
    sleep 0.5
done
[ "$(colors start $at)" -gt 20 ] || { echo "the window stays empty"; exit 1; }

xdotool mousemove 300 133 mousedown 1
for y in 200 300 400 493; do xdotool mousemove 300 $y; sleep 0.1; done
xdotool mouseup 1
sleep 0.5
picture dragged
xdotool key ctrl+z
sleep 0.5
picture undone

echo "colors at the start: $(colors start $at), $(colors start $to); after dragging: $(colors dragged $at), $(colors dragged $to); undone: $(colors undone $at), $(colors undone $to)"
[ "$(colors dragged $to)" -gt 20 ] && [ "$(colors dragged $at)" -lt "$(colors start $at)" ] || { echo "the node did not move"; exit 1; }
[ "$(colors undone $at)" -gt 20 ] && [ "$(colors undone $to)" -lt "$(colors dragged $to)" ] || { echo "Ctrl+Z did not bring it back"; exit 1; }
echo "ok: the window shows the graph, and a node can be dragged"
