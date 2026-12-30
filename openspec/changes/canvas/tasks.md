# Tasks

## 1. Drawing

- [ ] 1.1 Create the package `pkg/clotho` and the example `examples/flow` with entry points for desktop and browser; done when both show a window with an empty canvas next to a sidebar
- [ ] 1.2 `clotho.canvas` and `clotho.node` with custom content, zoom, sharp text and leaving out invisible nodes; done when tests pass for the scenarios of "Custom node content" and the placement tests taken over from the prototype
- [ ] 1.3 Draw handles and edges for all four sides; done when tests check position and direction and no stroke is dropped with 600 visible edges
- [ ] 1.4 Colors from the theme, with a way to replace them; done when there are screenshots in light and dark
- [ ] 1.5 Measure the frame time with 500 nodes of custom content on the reference device; done when the values are next to those of the prototype in `docs/canvas.md`

## 2. View and selection

- [ ] 2.1 Calculate hits for handle, node, edge and empty space; done when tests pass at the zoom levels 0.3, 1 and 2.5 and with overlapping nodes
- [ ] 2.2 Pan and zoom the view, also next to a sidebar; done when the tests for "Embedding in a window" pass, including with two canvases
- [ ] 2.3 Select by click, modifier key and rectangle, and show the selection; done when every scenario has a passing test

## 3. Changing the graph

- [ ] 3.1 Drag selected nodes together, with a click limit and one step in the history; done when the tests for "Drag the selection together" pass
- [ ] 3.2 Connect in both directions with `link` and a preview; done when the tests for "Connect in both directions", "Decide on connections" and "Show whether a connection is possible" pass
- [ ] 3.3 Cancel with Escape and by the system, also when the application removes a node involved; done when tests for dragging, connecting and the rectangle pass
- [ ] 3.4 Keyboard shortcuts, view-only mode and reporting changes; done when the tests for "Keyboard shortcuts", "View only" and "Report changes" pass

## 4. Browser and speed

- [ ] 4.1 Startup file for the browser with pinch and keyboard shortcuts; done when delete, undo and select all work in Chrome with real keyboard events and the page does not zoom along
- [ ] 4.2 Measure the frame time in Chrome undisturbed, determine the cause of the skipped frames and fix it; done when the 95th percentile is at most 16.7 ms, or `docs/canvas.md` proves the cause and the decision is with the project owner
- [ ] 4.3 Play the same sequence of inputs natively and as WebAssembly; done when both report the same end state

## 5. Completion

- [ ] 5.1 Finish the example with a text field, a button and typed handles; done when it was used by hand on the Mac and in Chrome
- [ ] 5.2 Add a short introduction to the README; done when the code shown compiles unchanged
- [ ] 5.3 Remove the prototype in `spikes/canvas` and adjust references; done when `blood check` passes and no link leads nowhere

## Workflow follow-up

- Archive `canvas-feasibility` before this change.
- After acceptance, archive this change and plan the extras (minimap, controls, automatic layout).
