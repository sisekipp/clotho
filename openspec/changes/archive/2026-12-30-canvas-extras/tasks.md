# Tasks

## 1. Minimap

- [x] 1.1 Draw nodes, selection and visible part; done when the tests for "Overview of the graph" and "Show the visible part" pass and there are screenshots in light and dark
- [x] 1.2 Measure the frame time with 500 nodes and the minimap on the reference device; done when the 95th percentile in Chrome and on the desktop is at most 16.7 ms and the values are in `docs/canvas.md`
- [x] 1.3 Move the view by pressing, dragging and with the wheel; done when the tests for "Move the view" and "Do not disturb the canvas" pass

## 2. Controls

- [x] 2.1 Buttons for zooming, fitting and locking with their signs and names; done when every scenario in `canvas-controls` has a passing test
- [x] 2.2 Check the signs in a real browser and in a window; done when there are screenshots of both

## 3. Automatic layout

- [x] 3.1 Layers, cycles and separate parts; done when the tests for "Arrange in layers" and "Any graph" pass
- [x] 3.2 Order within layers and positions; done when the tests for "Few crossings" and "No overlap" pass, the latter also with 200 randomly generated graphs
- [x] 3.3 One step in the history; done when the tests for "One step in the history" pass
- [x] 3.4 Measure 500 nodes and 600 edges; done when arranging takes at most 100 ms on the reference device, or the value and its cause are in `docs/canvas.md`

## 4. Completion

- [x] 4.1 Add minimap, controls and an "Arrange" button to `examples/flow`; done when it was used by hand on the Mac and in Chrome
- [x] 4.2 Extend `replay.mjs` with arranging and the minimap; done when the native and the WebAssembly build report the same end state
- [x] 4.3 Describe the three parts in the README; done when the code shown compiles unchanged

## Workflow follow-up

- After acceptance, archive this change.
