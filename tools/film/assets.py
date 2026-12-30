"""Turns the banner into what the film needs: mark.png (the logo without its middle strand),
type.png (the name and the two lines), strand.blood (that strand as triangles, because the
camera flies through its knot) and graph.blood.

    python3 assets.py ../../docs/assets/banner-dark.svg JetBrainsMono.ttf OUT_DIR
"""
import pathlib
import re
import subprocess
import sys

import mapbox_earcut
import numpy as np

import graph

# The middle strand's knot: its outline and its hole, found by their bounding boxes.
STRAND = ((134.1, 279.7), (144.3, 338.1))
PX_PER_UNIT = 6
# x, y, w, h of the nodes "amount", "color" and "wave", also in clotho.blood: the wide cut, then the tall one.
HEROES = (
    ((-335, -60, 240, 170), (-45, 45, 200, 210), (285, -20, 330, 270)),
    ((-110, -235, 270, 130), (120, -50, 210, 140), (-15, 167, 390, 170)),
)
# The logo ends left of this line, the type starts right of it.
TYPE_FROM = 250


def contours(d):
    for part in d.split("Z"):
        pts = [(float(x), float(y)) for x, y in re.findall(r"(-?[\d.]+) (-?[\d.]+)", part)]
        if pts:
            yield part + "Z", pts


def corner(pts):
    return tuple(round(min(axis), 1) for axis in zip(*pts))


def main(svg_path, font_path, out):
    out = pathlib.Path(out)
    svg = pathlib.Path(svg_path).read_text()
    svg, n = re.subn(r"<rect [^>]*/>", "", svg, count=1)
    assert n == 1, "the banner's background moved"
    rings = {}
    mark = type_ = svg
    for d in re.findall(r' d="([^"]+)"', svg):
        left, right = [], []
        for part, pts in contours(d):
            if corner(pts) in STRAND:
                rings[corner(pts)] = pts
            else:
                (left if corner(pts)[0] < TYPE_FROM else right).append(part)
        mark = mark.replace(d, "".join(left))
        type_ = type_.replace(d, "".join(right))
    outer, hole = (rings[c] for c in STRAND)

    for name, art in (("mark", mark), ("type", type_)):
        (out / f"{name}.svg").write_text(art)
        subprocess.run(["rsvg-convert", "-z", str(PX_PER_UNIT), out / f"{name}.svg", "-o", out / f"{name}.png"], check=True)

    verts = np.array(outer + hole, dtype=np.float32)
    ends = np.array([len(outer), len(verts)], dtype=np.uint32)
    tris = mapbox_earcut.triangulate_float32(verts, ends).reshape(-1, 3)
    border = set()
    start = 0
    for end in ends:
        ring = list(range(start, end))
        border |= {frozenset(e) for e in zip(ring, ring[1:] + ring[:1])}
        start = end
    rows = []
    for a, b, c in tris.tolist():
        # Edges shared by two triangles stay sharp (AB 8, BC 16, CA 32), so no seams show.
        flags = sum(bit for bit, e in ((8, (a, b)), (16, (b, c)), (32, (c, a))) if frozenset(e) not in border)
        xy = ", ".join(f"{v:.1f}" for i in (a, b, c) for v in verts[i].tolist())
        rows.append(f"    [{xy}, {flags}.0]")
    lines = ",\n".join(rows)
    (out / "strand.blood").write_text(
        "/// The middle strand of the logo as triangles: three corners in banner units, then the inner edges.\n"
        "/// Written by assets.py.\n"
        f"namespace bloodshot.clotho\n\npub const STRAND: [[f32; 7]; {len(rows)}] = [\n{lines}\n]\n"
    )

    graph.build(out / "mark.png", (outer, hole), HEROES, out)

    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont

    instantiateVariableFont(TTFont(font_path), {"wght": 700}).save(out / "mono.ttf")


if __name__ == "__main__":
    main(*sys.argv[1:])
