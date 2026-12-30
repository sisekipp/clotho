"""Lays out the film's graph twice: loose, as you would scatter nodes, and packed into the shape of the logo.
Writes graph.blood. Run by assets.py."""
import numpy as np
from PIL import Image
from scipy.optimize import linear_sum_assignment
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import minimum_spanning_tree
from scipy.spatial.distance import cdist

NODES, EDGES = 500, 600
WORLD = 10.2  # graph units per banner unit once the nodes form the logo
MARK = (149.4, 187.0)  # the middle of the logo in the banner
SHAPE = 1.6  # width of a card over its height
GAP = 0.9  # between cards, in banner units


def pack(inside, px, largest):
    """Covers the logo with cards, the biggest that fit first. Returns x, y, w in banner units."""
    free = inside.copy()
    out = []
    rng = np.random.default_rng(7)
    for w in np.arange(largest, 1.9, -0.4):
        bw, bh = int((w + GAP) * px), int((w / SHAPE + GAP) * px)
        while True:
            table = np.pad(free, ((1, 0), (1, 0))).astype(np.int32).cumsum(0).cumsum(1)
            full = table[bh:, bw:] - table[:-bh, bw:] - table[bh:, :-bw] + table[:-bh, :-bw] == bh * bw
            ys, xs = np.nonzero(full)
            if len(xs) == 0:
                break
            # Of the free places, take one next to what is already covered, so that no strips are left over.
            i = np.argmin(xs * 0.35 + ys + rng.random(len(xs)) * 4)
            x, y = xs[i], ys[i]
            free[y : y + bh, x : x + bw] = False
            out.append(((x + bw / 2) / px, (y + bh / 2) / px, w))
            if len(out) > NODES * 2:
                return np.array(out)
    return np.array(out)


def scatter(rx, ry, keep_out):
    """Evenly loose places in an ellipse, away from the three named nodes."""
    rng = np.random.default_rng(3)
    cand = rng.uniform(-1, 1, (60000, 2))
    cand = cand[(cand**2).sum(1) < 1] * (rx, ry)
    for x, y, w, h in keep_out:
        cand = cand[(abs(cand[:, 0] - x) > w / 2 + 110) | (abs(cand[:, 1] - y) > h / 2 + 75)]
    squash = np.array([1.0, 1.45])
    picked = [int(np.argmin((cand**2).sum(1)))]
    far = cdist(cand * squash, cand[picked] * squash)[:, 0]
    for _ in range(NODES - 4):
        i = int(np.argmax(far))
        picked.append(i)
        far = np.minimum(far, cdist(cand * squash, cand[i : i + 1] * squash)[:, 0])
    return cand[picked]


def build(mark_png, strand, heroes, out):
    """`heroes` holds x, y, w, h of the three named nodes for the wide and for the tall cut."""
    alpha = Image.open(mark_png).getchannel("A")
    px = 4
    alpha = alpha.resize((860 * px, 372 * px), Image.LANCZOS)
    from PIL import ImageDraw

    pen = ImageDraw.Draw(alpha)
    pen.polygon([(x * px, y * px) for x, y in strand[0]], fill=255)
    pen.polygon([(x * px, y * px) for x, y in strand[1]], fill=0)
    inside = np.array(alpha)[:, : 250 * px] > 110

    lo, hi = 3.0, 16.0
    for _ in range(9):
        mid = (lo + hi) / 2
        cards = pack(inside, px, mid)
        lo, hi = (mid, hi) if len(cards) > NODES else (lo, mid)
    cards = pack(inside, px, lo)[:NODES]
    assert len(cards) == NODES, len(cards)
    print(f"largest card {lo:.2f}, smallest {cards[:, 2].min():.2f}")
    goal = (cards[:, :2] - MARK) * WORLD

    # The named nodes end up side by side at the top of the hood.
    d = cdist(cards[:, :2], cards[:, :2])
    mid = int(np.argmin(cdist(cards[:, :2], [(149, 62)])[:, 0]))
    near = [i for i in np.argsort(d[mid]) if i != mid]
    left = next(i for i in near if cards[i, 0] < cards[mid, 0] - 1)
    right = next(i for i in near if cards[i, 0] > cards[mid, 0] + 1)
    first = [left, mid, right]
    order = first + [i for i in range(NODES) if i not in first]
    goal, size, d = goal[order], cards[order, 2], d[np.ix_(order, order)]

    tree = minimum_spanning_tree(coo_matrix(d)).tocoo()
    edges = {tuple(sorted(e)) for e in zip(tree.row.tolist(), tree.col.tolist())} | {(0, 1), (1, 2)}
    rows, cols = np.triu_indices(NODES, 1)
    for i in np.argsort(d[rows, cols]):
        if len(edges) == EDGES:
            break
        edges.add((int(rows[i]), int(cols[i])))

    loose = []
    for (rx, ry), spots in zip(((3000, 1620), (1720, 2250)), heroes):
        places = scatter(rx, ry, spots)
        # Every node takes the place that keeps all ways short, so neighbours stay neighbours.
        a, b = linear_sum_assignment(cdist(goal[3:] * (rx / 1100, ry / 1600), places) ** 2)
        assert (a == np.arange(NODES - 3)).all()
        loose.append(np.vstack([[s[:2] for s in spots], places[b]]))
    wide, tall = loose
    directed = [(a, b) if wide[a, 0] <= wide[b, 0] else (b, a) for a, b in sorted(edges)]
    lines = ["/// The film's graph: 500 nodes and 600 edges, written by graph.py.", "namespace bloodshot.clotho", ""]
    lines.append("/// Per node: its place in the wide and in the tall cut, its place in the logo, and its width there.")
    lines.append(f"pub const NODES: [[f32; 7]; {NODES}] = [")
    for i in range(NODES):
        v = [*wide[i], *tall[i], *goal[i], size[i] * WORLD]
        lines.append("    [" + ", ".join(f"{x:.1f}" for x in v) + "],")
    lines += ["]", "", f"pub const EDGES: [[u16; 2]; {EDGES}] = ["]
    lines += [f"    [{a}, {b}]," for a, b in directed]
    lines += ["]", ""]
    (out / "graph.blood").write_text("\n".join(lines))
    return wide, tall, goal, size, directed
