# Proposal

## Why

Whoever builds a graph often needs the same group of nodes twice, and today has to create and connect every copy by hand. Placing nodes in line is also tedious: there is nothing to go by, and every position depends on a steady hand.

## What Changes

- **Copy, cut and paste:** Cmd/Ctrl+C, X and V copy the selected nodes with the edges between them. Pasting is one step for undo, and the new nodes are selected.
- **Grid:** the canvas can show a grid of dots or lines that moves and zooms with the graph.
- **Snapping:** nodes that are dragged can snap to this grid.
- The core offers copying and pasting as functions, so that applications can have their own buttons or keep the copy elsewhere.
- **BREAKING:** the application's data in nodes and edges must be copyable with `clone`. Blood does this by itself for plain data.

Grid and snapping are off until the application turns them on.

Not part of this change:

- the clipboard of the system, and with it copying between two windows or browser tabs
- duplicating with a single shortcut or by dragging with Alt held
- pasting at the pointer
- guide lines that align nodes with each other, and snapping sizes
- moving nodes with the arrow keys
- snapping what the program itself places, and moving existing nodes onto the grid

## Capabilities

### New Capabilities

- `copy-paste`: What is copied, what pasting creates, and where.
- `grid`: What the grid shows at each zoom level, and how nodes snap to it.

### Modified Capabilities

- `canvas-input`: The keyboard shortcuts gain copy, cut and paste.

## Impact

- **Code:** a new file in `pkg/clotho_core` for copying and pasting, one in `pkg/clotho` for the grid, new variants in `clotho.Msg`, and two fields in `clotho.Flow`.
- **Example:** `examples/flow` shows the grid, snaps to it, and gets a button for both. `app.js` passes the three shortcuts on.
- **Dependencies:** no new ones.
