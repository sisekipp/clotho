# Tasks

## 1. Foundation

- [x] 1.1 Create `workspace.blood` and the package in `spikes/canvas/` with compiler 0.0.26, `ui` and `ui.web`; done when `blood check` passes without errors
- [x] 1.2 Open an empty desktop window; done when `blood run` shows a window on the Mac
- [x] 1.3 Build the same as WebAssembly and serve it locally; done when Chrome shows the same empty surface without errors in the console

## 2. Calculations

- [x] 2.1 Write the conversion between world and view coordinates and zooming around the pointer with the limits 0.1 and 4; done when tests show that the point under the pointer stays in place
- [x] 2.2 Move nodes, create an edge, refuse a duplicate edge and find the target handle; done when every scenario of "Move nodes" and "Connect nodes" has a passing test
- [x] 2.3 Write a generator for a test graph with 500 nodes and 600 edges that is the same every time; done when a test confirms the counts and that two runs are equal

## 3. Show and operate nodes

- [x] 3.1 Place nodes by their bottom right corner, scale them, and leave out those outside the visible area; done when tests without a window confirm the rectangles at negative coordinates and at the zoom levels 0.5, 1 and 2.5
- [x] 3.2 Connect dragging nodes, panning the view and zooming with the wheel; done when tests with simulated input pass the scenarios from the spec
- [x] 3.3 Add zooming by trackpad pinch in the browser; done when the surface zooms in Chrome and the page keeps its size
- [x] 3.4 Rasterize text at its real size after zooming; done when a test confirms unscaled text at 0.3, 1 and 2.7 and the text looks sharp on the Mac

## 4. Edges

- [x] 4.1 Distribute edges over drawing surfaces in groups of at most 16 and leave out invisible ones; done when a test with 600 visible edges reports no dropped strokes
- [ ] 4.2 Draw handles and a preview while connecting; done when connecting works in tests and by hand on both platforms

## 5. Measure and decide

- [x] 5.1 Record frame times for panning, zooming and dragging for ten seconds each on the reference device, on the desktop and in Chrome; done when raw data and 95th percentiles are available
- [x] 5.2 Play the same sequence of inputs in the native build and in the WebAssembly build; done when the end states match
- [x] 5.3 Write `docs/feasibility.md` with measurements, screenshots of the zoom levels, gaps in `ui` and the decision according to section 7 of the design; done when every scenario of the spec is listed as met or not met

## Workflow follow-up

- The project owner decides from the report whether the follow-up changes come as planned.
- Then archive the change.
