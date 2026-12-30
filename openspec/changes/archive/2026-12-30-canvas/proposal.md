# Proposal

## Why

The prototype shows fixed boxes, and the core `clotho_core` draws nothing. Only a canvas that combines the two turns Clotho into a library with which someone can build their own node editor for desktop and browser.

## What Changes

- A new package `clotho` draws a `clotho_core.Editor` with Blood's `ui` and turns input into changes. Whoever adds it gets the core along with it.
- **Custom nodes:** the application draws the content of every node itself, including buttons and text fields. Clotho takes care of position, zoom, handles and edges.
- **Interaction:** drag nodes alone or together, connect, select by click and rectangle, delete, undo and redo, pan and zoom the view.
- **Connection rules:** the application decides which connections are allowed. While dragging, users already see whether letting go will create an edge.
- **Embedding:** the canvas can be one part of the window, for example next to a sidebar.
- **Speed in Chrome:** the cause of the skipped frames while zooming and dragging is tracked down and, as far as possible without touching `ui`, fixed.
- An example program runs as a window and in the browser.

Not part of this change:

- minimap, zoom buttons, background grid and automatic layout
- nodes that size themselves to their content. The application sets the size.
- labels on edges, custom edge shapes and reattaching existing edges
- the view following along when a drag reaches the border
- touch, pinch on the desktop, mobile and terminal
- saving and loading, copy and paste
- publishing as a package, and promises about API stability

## Capabilities

### New Capabilities

- `canvas-input`: How mouse and keyboard change the graph, the selection and the view.
- `app-integration`: What an application contributes and learns when it embeds the canvas: node content, connection rules, embedding and notifications.

### Modified Capabilities

- `node-canvas`: Extended with selection, handles as set by the application, and showing allowed connections. The requirements from `canvas-feasibility` continue to apply unchanged, including the one on frame time.

## Impact

- **Code:** a new package `pkg/clotho/` and an example in `examples/flow/` with entry points for desktop and browser. The prototype in `spikes/canvas/` is removed at the end, its report stays.
- **Core:** `clotho_core` gets small additions at most, its specs do not change.
- **Dependencies:** `ui` and `ui.web` from Blood 0.0.26. Applications have to allow `allow_ffi` for them, as before.
- **Order:** requires the core in `main`. `canvas-feasibility` must be archived before this change, because it creates `node-canvas`.
