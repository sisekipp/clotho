# Proposal

## Why

Every edge looks the same today: a gray curve. A graph often has to show more, such as a direction, a kind of connection, a name, or that something is running. And whoever connected the wrong handle has to delete the edge and draw it again, which also loses its data.

## What Changes

- **Shapes:** edges can be curves as before, straight lines, or steps with rounded corners.
- **Arrowheads:** open or filled, at either end.
- **Own look per edge:** color, width, dashes, and pulses that move toward the target. The application decides from the edge and its data.
- **Own path:** an edge can run through any points that the application gives.
- **Own drawing:** the application can draw along an edge, on top of its line or instead of it.
- **Labels:** any content of `ui` in the middle of an edge, such as a text or a button.
- **Reconnecting:** dragging the end of a selected edge to another handle moves it there. The edge keeps its id and its data.

Applications that do nothing keep the edges they have now.

Not part of this change:

- edges that find their way around nodes by themselves, or that people bend with the mouse. Applications can build both with an own path
- built-in arrowheads of other shapes, and labels at the ends
- everything else on the [way to React Flow's features](../../../README.md#the-plan)

## Capabilities

### New Capabilities

- `edge-looks`: What shapes, arrowheads, lines and labels edges can have, and how the application chooses them.

### Modified Capabilities

- `graph-model`: An edge can be moved to other handles.
- `node-canvas`: Edges are no longer always curves.
- `canvas-input`: Dragging the end of a selected edge reconnects it.

## Impact

- **Code:** `pkg/clotho_core` gets a function for reconnecting. In `pkg/clotho`, drawing, hit testing and the preview use the shape of the edge.
- **API:** new functions, `clotho.canvas_with`, `clotho.edge_label`, `clotho.edge_paint` and `Flow.edge_ends`, and new types for the look. `clotho.Msg` gets new fields and variants; applications only pass it on.
- **Example:** `examples/flow` shows arrowheads, labels and an edge drawn by the example itself.
- **Dependencies:** no new ones. The file format stays the same, because the look is not saved.
