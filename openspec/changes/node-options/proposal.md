# Proposal

## Why

A node has the size that the program gave it, and the user cannot change it. All nodes are equal: none can be protected from being moved or deleted, or left out for a while. A node that was added early always lies below the later ones. And buttons for a node have to be part of the node, where they shrink when the user zooms out.

## What Changes

- **Resize:** the user can pull the corners and sides of a selected node, within limits that the application sets for each node.
- **Lock:** the user cannot move, resize or delete a locked node. Selecting, connecting and its content still work.
- **Hide:** a hidden node and its edges are not shown and cannot be hit, but stay in the graph.
- **Order:** nodes can be brought to the front or sent to the back. If the application wants it, selected nodes lie on top.
- **Toolbar:** a place for buttons next to a node that keeps its size at every zoom.

Lock, hide, order and limits are part of the graph: undo takes them back, and they are saved with it. Without them, everything stays as it is.

Not part of this change:

- **Size from the content.** `ui` does not tell a program how large something became, see [design](design.md#7-no-size-from-the-content-yet). It stays on the plan
- another shape of the pointer over corners and sides. `ui` does not let a program choose it
- switches for selecting and connecting single nodes. The rule for connections already covers the second
- nodes inside of nodes, which are the [next step](../../../README.md#the-plan)

## Capabilities

### New Capabilities

- `node-resize`: Change the size of a node with the pointer.
- `node-toolbar`: Show controls next to a node, independent of the zoom.

### Modified Capabilities

- `graph-model`: Every node has options that the application can set.
- `node-canvas`: The canvas respects locked and hidden nodes and the new order.
- `selection`: Deleting the selection leaves locked nodes.
- `saved-graph`: The options are saved, and older documents still load.

## Impact

- **Core:** `Node.options`, `Editor.set_options`, `Editor.bring_to_front` and `Editor.send_to_back`.
- **Canvas:** `clotho.nodes` draws all nodes in the right order and replaces the loop around `clotho.node`, which stays. New are also `clotho.toolbar`, `Flow.order`, `Flow.lift_selected` and `Look.size`.
- **File format:** nodes get the field `options`. The format number stays 1, because older documents load unchanged. An older version of Clotho skips the field, so it shows hidden nodes.
- **Example:** `examples/flow` gets resizable text nodes, a toolbar, and entries in its menu.
- **Dependencies:** no new ones.
