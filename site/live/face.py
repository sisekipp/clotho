"""Writes face.blood: 500 nodes and 600 edges, loose and in the shape of the logo, as in the film.

    pip install numpy scipy pillow && python3 site/live/face.py
"""
import pathlib
import re
import sys
import tempfile

import numpy as np
from PIL import Image, ImageChops, ImageDraw

root = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(root / "tools/film"))
import graph  # noqa: E402

KNOT = ((134.1, 279.7), (144.3, 338.1))  # the middle strand's outline and hole, as in assets.py
SCALE = 4
svg = (root / "docs/assets/banner-dark.svg").read_text()
picture = Image.new("1", (860 * SCALE, 372 * SCALE))
rings = {}
for d in re.findall(r' d="([^"]+)"', svg):
    for part in d.split("Z"):
        points = [(float(x), float(y)) for x, y in re.findall(r"(-?[\d.]+) (-?[\d.]+)", part)]
        if not points or min(x for x, _ in points) > 250:
            continue
        rings[tuple(round(min(axis), 1) for axis in zip(*points))] = points
        one = Image.new("1", picture.size)
        ImageDraw.Draw(one).polygon([(x * SCALE, y * SCALE) for x, y in points], fill=1)
        picture = ImageChops.logical_xor(picture, one)
full = Image.new("RGBA", picture.size)
full.putalpha(picture.convert("L"))
with tempfile.TemporaryDirectory() as work:
    work = pathlib.Path(work)
    full.save(work / "mark.png")
    heroes = ((-335, -60, 240, 170), (-45, 45, 200, 210), (285, -20, 330, 270))
    wide, _, goal, size, edges = graph.build(work / "mark.png", tuple(rings[c] for c in KNOT), (heroes, heroes), work)
rows = np.column_stack([wide, goal, size * graph.WORLD]).round().astype(int)
lines = ["/// 500 nodes and 600 edges in the shape of Clotho's logo. Written by face.py.", "namespace site_live", ""]
lines += ["/// Of each node: its middle when loose, its middle in the logo, and its width.", f"const FACE: [[i16; 5]; {len(rows)}] = ["]
lines += ["    [" + ", ".join(map(str, row)) + "]," for row in rows]
lines += ["]", "", f"const THREADS: [[u16; 2]; {len(edges)}] = ["]
lines += [f"    [{a}, {b}]," for a, b in edges] + ["]", ""]
(root / "site/live/face.blood").write_text("\n".join(lines))
