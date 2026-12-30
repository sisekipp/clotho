# Tasks

## 1. Core

- [ ] 1.1 `Node.options` and `Editor.set_options`, with history and saving; done when the tests for "Options of a node" and "Save the options" pass
- [ ] 1.2 `bring_to_front` and `send_to_back`; done when the tests for "Change the order" pass
- [ ] 1.3 Leave hidden nodes out of selection, bounds and layout; done when the tests for "Hidden nodes stay in the graph" pass

## 2. Canvas

- [ ] 2.1 `clotho.nodes`, `Flow.order` and `lift_selected`; done when the tests for "Order of the nodes" and "Selected nodes on top" pass
- [ ] 2.2 Locked and hidden nodes; done when the tests for "Locked nodes" and "Hidden nodes" pass
- [ ] 2.3 Resizing; done when the tests for `node-resize` pass
- [ ] 2.4 `clotho.toolbar`; done when the tests for `node-toolbar` pass

## 3. Completion

- [ ] 3.1 Use all of it in `examples/flow`; done when it was tried by hand on the Mac and in Chrome
- [ ] 3.2 Extend `replay.mjs` with resizing, locking and a new order; done when the native and the WebAssembly build report the same end state
- [ ] 3.3 Measure frame times with 500 nodes before and after; done when the values are in `docs/canvas.md`
- [ ] 3.4 Describe it in the README; done when the code shown compiles unchanged

## Workflow follow-up

- After acceptance, archive this change.
