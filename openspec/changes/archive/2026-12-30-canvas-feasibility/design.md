# Design

## Context

Motivation and scope are in `proposal.md`, the required behavior is in `specs/node-canvas/spec.md`. The basis is Blood 0.0.26 (commit `5e39bf1`).

**Tested** with a small test without a window against `ui` 0.0.26 on Linux:

| Question | Result |
|---|---|
| Can a node lie at negative coordinates? | Yes. A node of 100×40 lay at x=-60, y=-20. |
| Does the pointer hit an enlarged node? | Yes. At zoom 2.5 the node could be grabbed at a spot that belongs to it only when enlarged. |
| In which coordinates do drags arrive? | In view points, not scaled. Moving 10 points at zoom 2.5 gave the value 10. |
| Does the wheel reach the canvas over a node? | Yes, as long as the node itself does not ask for the wheel. |
| How long does building a frame with 500 nodes take? | About 3.7 ms per frame in development mode in a Linux VM, without edges and without a GPU. |

**Only read in the source code:**

- A drawing surface holds [256 strokes](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/ui/canvas.blood). A cubic Bézier curve takes up to 16 of them.
- The browser adapter [ignores the wheel with Ctrl or Cmd](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/ui/web/js/host.js). That is also how browsers usually report the trackpad pinch.
- The search found no pinch gesture in the native window layers of `ui` for macOS, Linux and Windows.
- `Style.scale` scales [only after layout](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/ui/style.blood). The space taken up in the layout therefore stays the same.

When this plan was written, the window, GPU output and the browser build were **not** tested yet. The [report](../../../../docs/feasibility.md) covers them.

## Goals / Non-Goals

**Goals:**

- Settle the three risks of placement, number of edges and frame time with measurements.
- Separate calculations and drawing so that the core can be written anew and cleanly in the next change.

**Non-Goals:**

- A finished package structure or stable names.
- Changes to `ui` or a fork of it.

## Decisions

### 1. Place nodes by their bottom right corner

Every node lies in a slot of its own in a `v.stack`. The slot reaches from the top left corner of the canvas to the bottom right corner of the node and aligns its content at the end. If the node is larger than the slot, it sticks out on the left or at the top. [Blood's layout explicitly keeps this negative offset](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/ui/slab/layout.blood).

```blood
v.row_at("slot", i, ui.Box { w: .Fixed(right), h: .Fixed(bottom), justify: .End, align: .End }) { mut v =>
    v.col("node", ui.Box { style: scaled, w: .Fixed(node_w), h: .Fixed(node_h) }) { mut v => ... }
}
```

`right` and `bottom` are positive for every visible node. Nodes outside the visible area are not declared at all.

Alternatives:

- *Distances through `pad`:* ruled out, because negative values are set to 0.
- *Offset through animation tracks (`Prop.X`, `Prop.Y`):* possible, but meant for animation and harder to follow.
- *Painting everything on one drawing surface:* loses controls, text input and accessibility in the nodes.

### 2. Zoom each node instead of the whole surface

Every node gets a `scale` with its anchor at the bottom right, matching decision 1. Clotho converts positions from world to view coordinates itself. That keeps culling and hit testing simple.

Alternative: one scaled surface. The slots would then have to lie in world coordinates, and negative world coordinates would need special treatment.

**Addendum after the first test on the Mac:** on the desktop, `scale` enlarges [glyphs that are already rasterized](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/ui/mac/metal_mac.m), which makes text blurry. Nodes are therefore laid out at the zoom level right away, with a matching font size. Only during a zoom does `scale` make up the rest, by a factor of at most 1.25. 120 ms after the last zoom step, the text is rasterized again at its exact size. Rasterizing again for every frame would be simpler, but would keep refilling Blood's limited glyph cache.

### 3. Distribute edges over several drawing surfaces

Edges lie on drawing surfaces below the nodes, in view coordinates. Every surface gets at most 16 edges, because 16 × 16 strokes are exactly the limit of 256. Edges whose bounding box does not touch the visible area are dropped first. With 600 visible edges, that makes 38 surfaces. `Ctx.dropped` must be 0 in every test.

Alternative: fill surfaces by the strokes actually used. That saves surfaces, but only pays off if the measurement shows a bottleneck here.

### 4. The wheel zooms, dragging empty space pans

This matches the [default of React Flow](https://reactflow.dev/learn/concepts/the-viewport) and works without the Ctrl key, which the browser adapter swallows. A small addition on our side catches the trackpad pinch in the browser: it takes wheel events with Ctrl, prevents the page zoom and passes them on without Ctrl. Pinch on the desktop goes into the report as a gap.

### 5. Calculations without `ui`

Conversion, zooming around the pointer, hitting handles and creating edges are pure functions on a state. Desktop and browser use the same functions `draw` and `on`. When a connection is dropped, Clotho determines the target handle itself from the positions, because the drag stays bound to the starting node.

### 6. Structure

```
workspace.blood          pins compiler 0.0.26
spikes/canvas/
  model.blood            state and calculations
  view.blood             draw and on
  desktop/               desktop entry point and benchmark
  web/                   browser entry point with HTML, JavaScript and benchmark
docs/feasibility.md      report
```

Desktop and browser are packages of their own in the workspace, because the browser build needs exports and the desktop package should not end up in the WebAssembly. The browser entry point follows Blood's own example [`tools/ui-preview`](https://github.com/anomalyco/blood/blob/v0.0.26/tools/ui-preview/README.md). If we take over code from it, we also take over the MIT license notice.

### 7. Decision rule

- **Go on as planned:** all scenarios of the spec are met on both platforms.
- **Go on with limitations:** all scenarios for operating the canvas are met, but the frame time on one platform is between 16.7 and 33 ms.
- **Another approach:** a scenario for operating the canvas cannot be met with `ui`, or the frame time is above 33 ms.

The reference device is a Mac mini with the current version of Chrome. The report names the model and versions.

## Risks / Trade-offs

- [500 nodes plus 38 drawing surfaces are too slow in the browser] → Measure first. Then simplify the node content at small zoom levels: below 0.3 the names are left out, since they would be less than 4 points tall. Cache what has not changed.
- [Scaled text looks blurry] → Happened, and fixed with the addendum to decision 2. In addition, check with screenshots at 0.1, 0.5, 1, 2 and 4 and record the result in the report.
- [Nodes with their own wheel behavior block zooming] → After 0.0.26, the development branch describes that [unused wheel events are passed on outward](https://github.com/anomalyco/blood/blob/84fd4b063bcdd97e1305e833da76d99f8473705e/pkg/ui/view.blood). Until then, only the canvas catches the wheel in the prototype.
- [A Blood update breaks the code] → Pin the version, upgrades as changes of their own.
- [The node size must be known before drawing] → It is fixed in the prototype. Sizes that depend on content belong in the canvas change.
