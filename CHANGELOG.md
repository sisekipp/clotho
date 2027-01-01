# Changelog

Until 1.0, a new version may change names and behavior. What a program has to change stands here. The number is the same for `clotho` and
`clotho_core`.

## 0.1.1

For Blood 0.0.30. Clotho itself works as before. To update a program:

- Add `allow_ffi: true` to the entry of `clotho` in `package.blood`. Blood now asks for this permission for every package that uses `ui`.
- For the browser, fetch the new `web.sh` and run `bash web.sh files web`, because Blood's drawing code has changed.

## 0.1.0

The first version, for Blood 0.0.28.

- **Canvas:** nodes with any content, handles, edges with shapes, arrowheads and labels, pan and zoom, minimap, buttons, grid, toolbars.
- **Editing:** select, move, connect, resize, copy, delete, undo and redo, with mouse, keyboard and fingers. Groups, locked and hidden nodes.
- **Data:** your own data in nodes and edges, saving as JSON, automatic layout. `clotho_core` does all of this without a screen.
- **Keyboard and screen readers:** everything but connecting works without a pointer.
- **Where:** in windows on macOS, Linux and Windows, and in browsers. The [README](README.md#where-it-works) says what was checked.
