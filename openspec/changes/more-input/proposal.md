# Proposal

## Why

The canvas knows the left mouse button, the wheel and a few shortcuts. An application cannot open a menu on a right click, react to a double click or show something under the pointer. Whoever drags a node to a place outside of the view has to let go, pan and drag again. And on a touch screen, nobody can zoom with two fingers.

## What Changes

- **Events for the application:** right click, double click, and letting go of a new edge over empty space. Each says where it happened and on what: node, edge, handle or empty space. The application decides what to do, such as opening a menu or adding a node.
- **Hovering:** if the application wants it, it learns what is under the pointer.
- **Panning at the border:** while the user drags a node, an edge or a selection rectangle close to the border, the view moves along.
- **Arrow keys** move the selected nodes.
- **Own shortcuts:** the application can change or switch off every shortcut of the canvas, and use all other keys itself.
- **Wheel and middle button:** the wheel can pan instead of zooming, and dragging with the middle button always pans.
- **Touch:** two fingers zoom and pan, and a long press counts as a right click.

Applications that do nothing get panning at the border, arrow keys, the middle button and touch. Everything else stays as it is.

Not part of this change:

- a menu of our own. `ui` has what is needed to draw one, and the example shows how
- panning over nodes with the space bar held
- phones. Touch is meant for tablets and laptops with a touch screen
- everything else on the [way to React Flow's features](../../../README.md#the-plan)

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `canvas-input`: More ways to pan, zoom and move, and shortcuts that the application can change.
- `app-integration`: The application learns about clicks, dropped edges and hovering.

## Impact

- **Code:** almost only `pkg/clotho`. The core stays as it is, except for moving nodes in one step while a key is held.
- **API:** new are `Flow.take_event`, `Flow.hovered`, the fields `hovering`, `keys`, `wheel` and `edge_pan` of `Flow`, and the types for them. `clotho.Msg` gets new fields and variants; applications only pass it on.
- **Browser:** `examples/flow/web/app.js` adds the right button, long presses, two fingers and more keys, which Blood's browser host leaves out.
- **Example:** `examples/flow` gets a menu on right click, adds a node on double click, and offers matching nodes when a new edge ends in empty space.
- **Dependencies:** no new ones. The file format stays the same.
