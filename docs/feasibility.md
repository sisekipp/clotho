# Feasibility: a node canvas on Blood's `ui`

As of December 29, 2026, Blood 0.0.26, commit `e48f9b9`. The change behind it is [canvas-feasibility](../openspec/changes/archive/2026-12-30-canvas-feasibility/proposal.md), the prototype is in [spikes/canvas](https://github.com/sisekipp/clotho/blob/d3a9c7e/spikes/canvas/README.md).

## Result

**Go on with limitations.** A node editor on `ui` works on the desktop and in the browser with the same code. On the desktop it is fast enough. In Chrome, zooming and dragging miss the target: in the last round, the 95th percentile of the gap between frames was 20 to 21 ms instead of at most 16.7 ms. By the [decision rule in the design](../openspec/changes/archive/2026-12-30-canvas-feasibility/design.md) (16.7 to 33 ms), that means: go on, but with this limitation.

The cause in Chrome is not known. During the last round, another program was running on the Mac that probably put load on the GPU. An undisturbed run is still missing.

## Measurements

500 nodes, 600 edges, 10 seconds per scenario, three runs. Device: Mac mini (Apple M4, 16 GB), macOS 27.0.1, 100 Hz display, Chrome 158 with WebGPU. The values are the range over the three runs in milliseconds.

**Desktop**, 1280 × 800, 60 inputs per second. This is the work per frame from the input to submission to the GPU. GPU time is not included.

| Scenario | Mean | 95th percentile | Maximum | late out of 1,800 |
|---|---|---|---|---|
| Panning, all nodes | 0.20–0.58 | 0.57–2.92 | 9.30 | 0 |
| Panning, with names | 2.44–3.32 | 4.17–4.76 | 6.13 | 0 |
| Zooming | 2.01–2.98 | 3.08–4.83 | 24.03 | 3 |
| Dragging a node | 1.86–2.62 | 3.64–4.10 | 5.80 | 0 |

**Chrome**, 1606 × 1223. "Work" is the time on the main thread, "gap" the time between two frames. At 100 Hz, 10 ms is ideal, and one skipped frame makes 20 ms.

| Scenario | Frames per second | Work, 95th percentile | Gap, 95th percentile |
|---|---|---|---|
| Idle, for comparison | 100 | 0 | 10.8–11.0 |
| Panning, all nodes | 97–100 | 2.9–5.3 | 10.1–10.9 |
| Panning, with names | 99–100 | 5.2–5.3 | 10.1–11.0 |
| Zooming | 83 | 9.2–9.3 | 20.1–20.6 |
| Dragging a node | 69–91 | 3.0–4.3 | 20.0–20.9 |

**Earlier round** with commit `889944d`, which still drew names at every zoom level: in one of five desktop runs, 466 of 600 frames were late while dragging. No other run showed this. Another compute-heavy program was started on the Mac during that time, which is a possible but unproven explanation. In Chrome, the 95th percentile of the gap was 20.9 to 30 ms while zooming and 20 to 59 ms while dragging.

## Scenarios of the spec

| Requirement | Desktop | Browser | Evidence |
|---|---|---|---|
| Free placement | met | met | tests at zoom 0.5, 1 and 2.5, screenshots |
| Move nodes | met | met | tests, comparison run |
| Pan the view | met | met | tests, comparison run |
| Zoom around the pointer | met | met | tests, comparison run |
| Sharp text | met | met | test of the font size, image comparison on the Mac |
| Hit areas follow the zoom | met | met | tests, comparison run |
| Connect nodes | met, not yet tried by hand | met | tests, checked in Chrome with a simulated mouse |
| Draw all edges | met | met | test: 600 edges, no dropped stroke |
| Smooth operation | met, without GPU time | **not met** when zooming and dragging | measurements above |
| Same behavior | met | met | `replay.mjs`: same end state down to the last bit |

The tests run without a window against the real layout and input handling of `ui`. Both platforms use the same code.

## Zoom levels

Captured in the browser on Linux, which draws without a GPU here: [0.1](feasibility/zoom-0_1.png), [0.5](feasibility/zoom-0_5.png), [1](feasibility/zoom-1.png), [2](feasibility/zoom-2.png), [4](feasibility/zoom-4.png). Below 0.3 the names are missing on purpose.

## Gaps in `ui` and how we deal with them

| Gap | How we deal with it |
|---|---|
| No free x/y placement | Nodes hang from the bottom right corner of a slot. Works without limitations. |
| `Style.scale` makes text blurry on the Mac | Lay out nodes at the zoom level, use `scale` only while zooming. |
| At most 256 strokes per drawing surface | At most 16 edges per surface. |
| The browser adapter ignores the wheel with Ctrl | Our own addition in `app.js`. Checked with a simulated Ctrl wheel, not yet on a trackpad. |
| No pinch on the desktop | Open. Zooming there only works with the wheel or by scrolling. |
| The browser adapter draws twice per wheel event | Open, a possible starting point for faster zooming. |

## What this means for the next changes

- **Core without an interface:** can come as planned. The calculations in the prototype did not depend on `ui`.
- **Canvas:** takes over the placement and the handling of text. The frame time in Chrome belongs there as a task of its own, starting with an undisturbed measurement and a recording of GPU time.
