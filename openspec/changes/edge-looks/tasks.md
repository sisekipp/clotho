# Tasks

## 1. Core

- [ ] 1.1 `Editor.reconnect` and `reconnect_if`; done when the tests for "Reconnect an edge" pass
- [ ] 1.2 Add reconnecting to the random edits; done when 10,000 of them with undo and redo keep the graph valid

## 2. Look

- [ ] 2.1 `EdgeLook`, `canvas_with`, the three shapes, dashes and pulses; done when the tests for "Choose the look per edge", "Shapes" and "Pulses" pass
- [ ] 2.2 Arrowheads; done when the tests for "Arrowheads" pass and there are screenshots in light and dark
- [ ] 2.3 Measure with 600 filled arrowheads on the reference device; done when 95 percent of the frames in Chrome and on the desktop take at most 16.7 ms and the values are in `docs/canvas.md`
- [ ] 2.4 Hit testing by shape; done when the tests for "Click what is visible" pass

## 3. Own edges, labels and reconnecting

- [ ] 3.1 Own path and `Flow.edge_ends`; done when the tests for "Own path" pass
- [ ] 3.2 `edge_paint`; done when the tests for "Own drawing" pass
- [ ] 3.3 `edge_label`; done when the tests for "Labels" pass
- [ ] 3.4 Drag the end of a selected edge; done when the tests for "Reconnect by dragging" pass

## 4. Completion

- [ ] 4.1 Show arrowheads and labels in `examples/flow`; done when looks, labels, an own edge and reconnecting were tried by hand on the Mac and in Chrome
- [ ] 4.2 Extend `replay.mjs` with reconnecting; done when the native and the WebAssembly build report the same end state
- [ ] 4.3 Describe it in the README; done when the code shown compiles unchanged

## Workflow follow-up

- After acceptance, archive this change.
