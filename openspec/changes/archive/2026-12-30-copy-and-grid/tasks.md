# Tasks

## 1. Copy and paste in the core

- [x] 1.1 `Editor.copy_selected`; done when the tests for "Copy the selection" pass
- [x] 1.2 `Editor.paste` and `paste_if`; done when the tests for "Paste as new elements" and "Find the new nodes" pass
- [x] 1.3 Add pasting to the random edits; done when 10,000 of them with undo and redo keep the graph valid

## 2. Copy and paste on the canvas

- [x] 2.1 Messages and shortcuts for copy, cut and paste; done when the tests for "Pasted nodes are visible", "Cut" and "Keyboard shortcuts" pass
- [x] 2.2 Pass the shortcuts on in `app.js`; done when a browser script copies, cuts and pastes nodes, and copies text in a field without adding a node

## 3. Grid

- [x] 3.1 Draw dots and lines; done when the tests for "Show a grid" and "Readable at every zoom level" pass and there are screenshots in light and dark
- [x] 3.2 Snap while dragging; done when the tests for "Snap while dragging" pass
- [ ] 3.3 Measure with 500 nodes on the reference device; done when 95 percent of the frames in Chrome and on the desktop take at most 16.7 ms and the values are in `docs/canvas.md`

## 4. Completion

- [x] 4.1 Show grid, snapping and copying in `examples/flow`; done when it was used by hand on the Mac and in Chrome
- [x] 4.2 Extend `replay.mjs` with copying, pasting and snapping; done when the native and the WebAssembly build report the same end state
- [x] 4.3 Describe all three in the README; done when the code shown compiles unchanged

## Workflow follow-up

- After acceptance, archive this change.
