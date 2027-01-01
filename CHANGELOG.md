# Changelog

Until 1.0, a new version may change names and behavior. What a program has to change stands here. The number is the same for `clotho` and
`clotho_core`.

## Next

- **Browser:** `start({ webgpu: false })` draws with Canvas 2D, also where the browser has WebGPU.

## 0.1.0

The first version, for Blood 0.0.28.

- **Canvas:** nodes with any content, handles, edges with shapes, arrowheads and labels, pan and zoom, minimap, buttons, grid, toolbars.
- **Editing:** select, move, connect, resize, copy, delete, undo and redo, with mouse, keyboard and fingers. Groups, locked and hidden nodes.
- **Data:** your own data in nodes and edges, saving as JSON, automatic layout. `clotho_core` does all of this without a screen.
- **Keyboard and screen readers:** everything but connecting works without a pointer.
- **Where:** in windows on macOS, Linux and Windows, and in browsers. The [README](README.md#where-it-works) says what was checked.
