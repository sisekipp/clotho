# Proposal

## Why

With the canvas, people can edit a graph, but in a large one they lose their way: nothing shows where they are, and zooming needs a wheel or a trackpad. An application that creates its graph itself, for example from a file, also has to work out every position on its own.

## What Changes

- **Minimap:** a small overview in a corner of the canvas shows all nodes and the visible part. Pressing or dragging in it moves the view.
- **Controls:** a small bar with four buttons: zoom in, zoom out, fit everything, and lock or unlock editing.
- **Automatic layout:** the core arranges a graph in layers along its edges, from left to right or from top to bottom, as one step that undo takes back.
- The example program shows all three. Applications that do not call them see no difference.

Not part of this change:

- a background grid, snapping to a grid, and alignment lines
- extra buttons in the bar, and custom drawing of nodes in the minimap. Applications can put their own `ui` elements on top of the canvas in the same way.
- edges in the minimap
- layouts other than layers (tree, force, circle), arranging only a part of the graph, and routing edges around nodes
- animated movement of the view or the nodes
- keyboard shortcuts for zooming and arranging

## Capabilities

### New Capabilities

- `minimap`: What the overview shows and how it moves the view.
- `canvas-controls`: What the buttons on the canvas do.
- `auto-layout`: How a graph is arranged automatically and what that guarantees.

### Modified Capabilities

None. The existing requirements stay valid, including the one on frame time with 500 nodes, now with the minimap visible.

## Impact

- **Code:** new files in `pkg/clotho` (minimap, controls) and `pkg/clotho_core` (layout), and new variants in `clotho.Msg`. Applications hand on `clotho.Msg` without looking inside, so they need no change.
- **Example:** `examples/flow` gets the minimap, the controls and an "Arrange" button. `examples/hello` stays as short as it is.
- **Dependencies:** no new ones.
