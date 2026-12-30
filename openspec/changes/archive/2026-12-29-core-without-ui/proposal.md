# Proposal

## Why

The prototype has shown that Blood's `ui` can carry Clotho, but its data model is throwaway: nodes are only positions, edges point at list indexes, and nothing can be deleted or undone. Before the real canvas is built, Clotho needs a core that applications and later interfaces can rely on.

## What Changes

- A new package `clotho_core` that does not depend on `ui`. It therefore also runs in tests, on servers and later in the terminal.
- **Graph:** nodes with a position, a size, handles and the application's own data, edges between handles, ids that stay valid, and rules for allowed connections.
- **Undo and redo:** every change to the graph can be reversed. Changes that belong together, such as a whole drag, count as one step.
- **Selection:** single and multiple nodes and edges, selection by rectangle, deleting the selection.
- **Viewport:** conversion between world and view, panning, zooming around a point, and fitting the graph.

Not part of this change:

- drawing, mouse gestures and keyboard shortcuts, which the following canvas change covers
- saving to and loading from a file
- nested nodes, groups and automatic layout
- several people editing together
- publishing a finished package, and promises about API stability
- changes to the prototype in `spikes/canvas/`

## Capabilities

### New Capabilities

- `graph-model`: Building and changing a graph of nodes, handles and edges, with rules that always keep it valid.
- `edit-history`: Undoing and redoing changes to the graph in meaningful steps.
- `selection`: Selecting nodes and edges and deleting what is selected.
- `viewport`: The section and zoom level at which the graph is viewed.

### Modified Capabilities

None. `node-canvas` from the change `canvas-feasibility` describes how the interface behaves and stays as it is.

## Impact

- **Code:** a new package in `pkg/clotho_core/` and an example in `examples/core/`, both members of `workspace.blood`.
- **Dependencies:** none added. The package needs only Blood's standard library in version 0.0.26, and no system capabilities.
- **Follow-up changes:** the canvas for desktop and web builds on this core and replaces the prototype. It gets the package name `clotho`.
