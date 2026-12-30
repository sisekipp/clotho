# Proposal

## Why

Clotho is meant to build on Blood's `ui`, but `ui` has no freely placed elements and no canvas viewport, and it limits drawing surfaces to 256 strokes. Before we settle on a public API, a working prototype has to show that a node editor with 500 nodes runs smoothly on the desktop and in the browser.

## What Changes

- A Blood workspace with a pinned compiler version.
- A prototype showing 500 nodes and 600 edges. Nodes can be moved and connected, the view can be panned and zoomed.
- The same canvas code runs as a desktop window and as WebAssembly in the browser. Only the entry point differs.
- Automated tests check placement, hit areas and coordinates without a window.
- A report records frame times and the gaps found in `ui`, and ends with a decision: go on as planned, go on with limitations, or take another approach.

Not part of this change:

- a stable public API; the prototype may be thrown away afterwards
- selecting several nodes, undo, saving and loading
- custom node types, minimap, controls and automatic layout
- mobile, terminal and Windows

## Capabilities

### New Capabilities

- `node-canvas`: Showing and directly manipulating a graph on a surface that can be panned and zoomed freely, with the same behavior on the desktop and in the browser.

### Modified Capabilities

None. There are no specs yet.

## Impact

- **Code:** a new workspace with the prototype in `spikes/canvas/`, and `docs/feasibility.md` as the report.
- **Dependencies:** Blood 0.0.26 with `ui` and `ui.web`. `ui` contains native code and therefore needs `allow_ffi`.
- **Tools:** Xcode Command Line Tools 16.3 or newer for the desktop window on macOS, `wasm-ld` and a Clang with `wasm32` for the browser build.
- **Follow-up changes:** the core without an interface, the actual canvas and the extras build on the result. If the decision goes against `ui`, they are planned anew.
