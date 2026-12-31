# The canvas: what was tested and measured

As of December 30, 2026, Blood 0.0.26, commit `8f68c0c`. The change behind it is [canvas](../openspec/changes/archive/2026-12-30-canvas/proposal.md), the code is in [pkg/clotho](../pkg/clotho), and the program used for all of this is [examples/flow](../examples/flow).

**Result:** the canvas keeps up with the display on the desktop and in Chrome. With 500 nodes, 95 percent of the frames in Chrome took at most 12 ms; the goal was 16.7 ms.

## How it looks

Captured in the browser on Linux: [dark](canvas/dark.png), [light](canvas/light.png), [zoomed in](canvas/zoom-2.png).

## Measurements

500 nodes and 600 edges, with custom content: a title and a calculated number in each node. 10 seconds per scenario, three runs. Device: Mac mini (Apple M4, 16 GB), 100 Hz display. The values are the range over the three runs in milliseconds.

### Desktop

Time to build one frame. Measured with commit `33fd782`; since then only the sidebar of the desktop example has changed.

| Scenario | Mean | 95th percentile | Longest | Late frames of 600 |
|---|---|---|---|---|
| Pan, whole graph visible | 0.68–2.81 | 2.54–3.36 | 38.20 | 2, 0, 0 |
| Pan with names | 2.75–2.95 | 3.59–3.79 | 6.80 | 0 |
| Zoom | 3.43–3.61 | 5.11–5.30 | 7.13 | 0 |
| Drag a node | 2.54–2.85 | 3.27–3.83 | 6.16 | 0 |

### Chrome 159

Window 1606 × 1279, device pixel ratio 1. "Gap" is the time between two frames; 10 ms is the least a 100 Hz display allows. The last column is a single run without [`bands.js`](../pkg/clotho/web/bands.js), in which every other part is the same.

| Scenario | Gap, mean | Gap, 95th percentile | Frames in 10 s | Frames without `bands.js` |
|---|---|---|---|---|
| Idle (control) | 10.0 | 11.6–11.8 | 997–1000 | 1000 |
| Pan, whole graph visible | 10.0 | 11.3–12.0 | 1000 | 1000 |
| Pan with names | 10.0–10.2 | 11.6–12.0 | 981–1000 | 148 |
| Zoom | 10.0–10.1 | 11.4–12.0 | 989–1000 | 539 |
| Drag a node | 10.0–10.1 | 11.6–12.0 | 994–1000 | 336 |

Panning with names keeps the main thread busy for 7.9–9.5 ms per frame (95th percentile), so a slower computer will drop frames there. Other programs were using the computer at the same time (load 3–5, GPU 33–92 %).

### Compared with the prototype

95th percentile in milliseconds, prototype values from [feasibility.md](feasibility.md). The prototype drew a single name per node; the browser window was 56 points lower and Chrome was version 158.

| Scenario | Desktop, prototype | Desktop, canvas | Chrome gap, prototype | Chrome gap, canvas |
|---|---|---|---|---|
| Pan, whole graph visible | 0.57–2.92 | 2.54–3.36 | 10.1–10.9 | 11.3–12.0 |
| Pan with names | 4.17–4.76 | 3.59–3.79 | 10.1–11.0 | 11.6–12.0 |
| Zoom | 3.08–4.83 | 5.11–5.30 | 20.1–20.6 | 11.4–12.0 |
| Drag a node | 3.64–4.10 | 3.27–3.83 | 20.0–20.9 | 11.6–12.0 |

To repeat it: [`bench.blood`](../examples/flow/desktop/bench.blood) for the desktop, [`measure.py`](../examples/flow/web/measure.py) for the browser. Adding `&bands` to the address switches `bands.js` off.

## Minimap, buttons and layout

Added with the change [canvas-extras](../openspec/changes/archive/2026-12-30-canvas-extras/proposal.md) and measured with commit `5a73224` on the same Mac, with the minimap and the buttons visible all the time. Values in milliseconds, as a range over three runs.

| Scenario | Desktop, 95th percentile | Desktop, longest | Late frames of 600 | Chrome gap, 95th percentile | Chrome, frames in 10 s |
|---|---|---|---|---|---|
| Pan, whole graph visible | 3.09–5.06 | 7.29 | 0 | 10.1–11.0 | 998–1000 |
| Pan with names | 3.71–6.23 | 8.98 | 0 | 10.1–11.0 | 997–1000 |
| Zoom | 5.25–6.49 | 10.49 | 0, 0, 2 | 10.2–10.9 | 995–1000 |
| Drag a node | 3.37–4.14 | 7.37 | 0 | 10.6–10.7 | 1000 |

The minimap does not cost any frames. The main thread is busy for up to 9.2 ms while panning with names (7.9–9.5 ms without the minimap) and up to 6.4 ms while dragging. The third desktop run was slower throughout; other programs were running at that time. The Chrome window was 56 points lower than in the measurements above.

Arranging 500 nodes and 600 edges takes 8.0–8.7 ms; the goal was 100 ms. The graph is a single chain with shortcuts over 100 layers, so it needs many placeholders. `examples/core/cli bench` repeats it.

Tested: 8 more tests for the minimap and the buttons, and 10 for the [layout](../pkg/clotho_core/layout_tests.blood), one of them with 200 random graphs. The replay now also arranges the graph, drags in the minimap and presses a button; both builds still end in the same state. In a browser, fields below the minimap neither show through nor react.

## Saving and loading

Measured on the same Mac mini with commit `b29fced`; the change behind it is [save-and-load](../openspec/changes/archive/2026-12-30-save-and-load/proposal.md).

| What | Time | Goal |
|---|---|---|
| Load 10,000 nodes and 12,000 edges into the core, slowest of 50 rounds, three runs | 1.3–1.4 ms | 100 ms |
| Copy the same graph into a document, slowest of 50 rounds, three runs | 0.16–0.19 ms | |
| Open a file with 500 nodes and 600 edges in Chrome, including reading the text, first of 50 rounds, two runs | 7.9–8.1 ms | 16.7 ms |
| The same, mean | 1.5 ms | |

That file has 175 KB. The times in Chrome do not include drawing the next frame. `examples/core/cli bench` and `?bench` in the browser repeat them.

Tested: the scenarios of the [spec](../openspec/specs/saved-graph/spec.md) in the [core](../pkg/clotho_core/document_tests.blood), one of them against the fixed text of format 1; up to 200 random graphs with a [damaged value](../pkg/clotho_core/random_tests.blood) each; loading during a drag; [saving, opening and canceling](../examples/flow/desktop/files_tests.blood) on the desktop with fake dialogs; and download and file picker in Chromium on Linux. The native build read and wrote a file from the browser without changing a byte.

Tried by hand on the Mac: the real file dialogs. Not tested yet: those on Windows.

## Copying and grid

Added with the change [copy-and-grid](../openspec/changes/archive/2026-12-30-copy-and-grid/proposal.md). Measured on the same Mac mini, alternating between commit `711ff13` with a visible grid and `222299c`, which has none, three runs each. Values in milliseconds, as a range over the runs.

| Scenario | Desktop, 95th percentile, grid | none | Chrome gap, 95th percentile, grid | none | Chrome, frames in 10 s, grid | none |
|---|---|---|---|---|---|---|
| Pan, whole graph visible | 2.98–4.82 | 2.98–5.16 | 10.7–11.8 | 11.1–12.0 | 1000 | 1000 |
| Pan with names | 3.63–4.96 | 3.60–5.00 | 10.8–11.9 | 11.0–11.9 | 998–1000 | 999–1000 |
| Zoom | 5.28–7.15 | 5.13–7.14 | 11.9–12.0 | 11.1–12.0 | 994–997 | 995–999 |
| Drag a node | 3.45–5.95 | 3.27–5.94 | 12.0 | 11.1–11.9 | 1000 | 1000 |

No desktop frame was late. While panning with names in Chrome, the grid adds about 0.5 ms per frame on the main thread (95th percentile 9.3–9.4 ms instead of 8.8–8.9 ms). That still fits into the 10 ms of this display, but only just. One more run without the grid was repeated, because another window came to the front.

The first version, `a8256f6`, was slower: with the grid, the frame in the minimap needed a third drawing layer, and the browser copies the whole picture for each. One of its four runs in Chrome reached only 810 of 1000 frames while panning with names and 823 while zooming (95th percentile of the gap 20.1 ms). Since the fix this has not happened again, but three runs do not prove that it was the only cause.

Tested: the scenarios for [copying](../pkg/clotho_core/copy_tests.blood) in the core, 10,000 random edits that now also paste, and copying, cutting, pasting, the grid and snapping on the [canvas](../pkg/clotho/canvas_tests.blood). The replay copies, cuts, pastes and snaps, and both builds end in the same state. In Chromium on Linux with real input events, the shortcuts work, and copying in a text field copies only the text.

## Edges

Added with the change [edge-looks](../openspec/changes/edge-looks/proposal.md).

Tested: choosing looks, shapes, arrowheads, pulses, own paths and drawings, labels, clicking and moving the ends of edges on the [canvas](../pkg/clotho/edge_tests.blood), and [moving edges](../pkg/clotho_core/reconnect_tests.blood) in the core, also within 10,000 random edits. Steps were checked for all 16 pairs of sides, each with 5 positions of the target. The replay clicks a label and moves an edge, and both builds end in the same state. In Chromium on Linux with real input events, clicking a label, removing the edge with its button, moving an end, Escape and undo work.

Cost of a frame of the test graph in WebAssembly under Node on Linux, without drawing, median in milliseconds. In this overview the arrowheads are smaller than 4 points and left out. The last column forces all 600 to be drawn, with that limit taken out:

| Pan, whole graph visible | Before (`d3e8293`) | Now | All 600 arrowheads |
|---|---|---|---|
| Program | 6.1 | 6.5 | 6.9 |
| Drawing layers (`bands.js`) | 3.5 | 3.7 | 5.1 |
| Strokes | 3,504 | 3,504 | 5,304 |

Not measured yet: the frame rate on the Mac, in Chrome and on the desktop.

Worth knowing:

- A step does not avoid nodes. It only turns so that it leaves and arrives straight.
- Pulses run once along every piece of an edge. A curve has up to 16 pieces, a step up to 9, so they look a little different.
- While the user moves an end of an edge, its label is hidden, because the line then shows above the nodes.
- A press on a label where a node lies above it goes to the node. For this, draw the labels before the nodes.

## Input

Added with the change [more-input](../openspec/changes/more-input/proposal.md).

Tested: right and double clicks, dropped edges, hovering, panning at the border, arrow keys, own shortcuts, the wheel and the middle button on the [canvas](../pkg/clotho/input_tests.blood). The replay uses the menu of the example, moves nodes with a held arrow key, double clicks, drops an edge and pans at the border, and both builds end in the same state. In Chromium on Linux with real input events, the menu, the middle button, held arrow keys, panning at the border and arrow keys in a text field work, and with its touch emulation, zooming with two fingers, canceling a drag with the second one and a long press.

Hovering in the graph with 500 nodes and 600 edges, in WebAssembly under Node on Linux: a movement of the pointer takes 1.5 ms (median), and 9.2 ms (95th percentile) when something else is under the pointer and the program draws again. Without hovering it takes 0.01 ms.

Not tested: a real touch screen, touch and the right button in desktop windows, and all of it by hand on the Mac.

Worth knowing:

- On a Mac desktop, a pinch on the trackpad does not zoom, because `ui` does not report it. With `wheel` set to `.Pan`, zooming there takes Cmd and the wheel.
- The arrow keys move nodes by exactly one step of the grid. A node that is off the grid stays off it.
- The view at the border moves on a timer and not in step with the display, and its speed was not measured on the Mac.

## Nodes

Added with the change [node-options](../openspec/changes/node-options/proposal.md).

Tested: locked and hidden nodes, the order, resizing and the toolbar on the [canvas](../pkg/clotho/node_tests.blood), and the options in the [core](../pkg/clotho_core/options_tests.blood), also among 10,000 random edits with undo and redo. Documents from before this change load. The replay resizes a node, locks it, brings it to the front and hides it, and both builds end in the same state. The same works in Chromium on Linux with real input events.

Panning with 500 nodes and 600 edges, in WebAssembly under Node on Linux, both builds taking turns:

| | Median | 95th percentile |
|---|---|---|
| Before | 5.8 ms | 9.0 ms |
| Now | 6.1 ms | 9.6 ms |
| Now, with one node brought to the front | 7.1 ms | 10.5 ms |

Not tested: all of it by hand on the Mac, and the frame rate there.

Worth knowing:

- The pointer keeps its shape over corners and sides, because `ui` does not let a program change it.
- `arrange` also moves locked nodes, because the program calls it.
- A pasted copy has the options of the original, so the copy of a locked node is locked.
- An earlier version of Clotho ignores the options, so it shows hidden nodes.

## Groups

Added with the change [groups](../openspec/changes/groups/proposal.md).

Tested: groups in the [core](../pkg/clotho_core/groups_tests.blood), also among 10,000 random edits with undo and redo and in 150 random graphs with nested groups that get arranged, and on the [canvas](../pkg/clotho/group_tests.blood): boxes and titles, clicks, dragging in and out, nodes that have to stay, resizing. Documents from before this change load. The replay makes groups, moves them, drags nodes in and out and arranges the graph, and both builds end in the same state. The same works in Chromium on Linux with real input events.

500 nodes and 600 edges, in WebAssembly under Node on Linux, the builds taking turns. Median and 95th percentile:

| | Before | Now | Now, with the nodes in 25 groups |
|---|---|---|---|
| Pan | 6.7 / 11.0 ms | 6.1 / 10.3 ms | 7.4 / 12.3 ms |
| Drag a node | 6.0 / 8.4 ms | 5.3 / 7.0 ms | 6.6 / 8.9 ms |

It got faster without groups because the canvas now finds out in one go which nodes lie on others.

Not tested: all of it by hand on the Mac, and the frame rate there.

Worth knowing:

- Where two groups overlap, the title of the lower one shows through the upper one. The canvas draws all boxes before the edges, and the program draws the titles after them.
- A group does not grow when a node is dragged to its border. `fit_group` adapts it.
- Dragging a node that sticks out of its group takes it out if the pointer is outside.
- An earlier version of Clotho ignores groups, so it shows them as ordinary nodes.

## Keyboard and screen reader

Added with the change [accessibility](../openspec/changes/accessibility/proposal.md).

Tested: [15 tests](../pkg/clotho/focus_tests.blood) with the real focus of `ui`, reading names from the tree that it hands to the screen reader. In Chromium on Linux, the example was used with keys alone: reach, select, move, go, delete and undo, and typing in a field. Every control has a name. The replay does the same in both builds, with the same end state.

500 nodes and 600 edges, all visible, in WebAssembly under Node on Linux, the builds taking turns. Median and 95th percentile of the first of four runs. The other runs were slower as a whole, by the same proportion:

| | Before | Now | Now, with the nodes in 25 groups |
|---|---|---|---|
| Pan | 6.7 / 10.6 ms | 8.4 / 13.6 ms | 9.3 / 14.8 ms |
| Drag a node | 5.8 / 11.0 ms | 7.5 / 13.8 ms | 8.6 / 15.2 ms |

With `focusable = false`, it takes as long as before. In the browser, up to 500 HTML buttons come on top, which these times do not contain.

Not tested: a screen reader, neither VoiceOver on the Mac nor any other, and the frame rate on the Mac.

Worth knowing:

- An edge with a label is reached twice: its label comes before the nodes, because it is drawn there, and the edge again after its node.
- The ring for an edge sits where the middle of an edge with the standard look is. For an own path, it can lie beside the edge.
- Names are not looked up again by themselves. Without a new `name_nodes`, a new node is called by its number.
- After a click, the canvas has the focus, not the node.

## What was tested

| What | How |
|---|---|
| Placement, zoom, selection, dragging, connecting, canceling, shortcuts, view only, two canvases | [27 of the tests](../pkg/clotho/canvas_tests.blood) against the real layout and input handling of `ui`, without a window |
| Same behavior on both platforms | [`replay.mjs`](../examples/flow/web/replay.mjs) plays the inputs of a [native test](../examples/flow/replay_tests.blood) into the WebAssembly build: same end state down to the last bit |
| Mouse, keyboard and fingers in a browser | [17 tests](../tests/browser/browser.test.mjs) with real input events in Chromium, Firefox and WebKit, on Linux, macOS and Windows, and in Safari |
| Windows on the desktop | A node dragged on [Linux](../tests/window.sh) and [Windows](../tests/window.ps1), and the example opened on macOS |

What works on which system is in the [README](../README.md#where-it-works). Not tested yet: a trackpad pinch by hand, a real touch screen, Wayland, and the picture in Safari.

## Limits of `ui` and how we deal with them

| Limit | How we deal with it |
|---|---|
| A button or field below another node still reacts, because `ui` does not count a plain box as a cover | Every node has an invisible box underneath that takes presses, which is also what gets the focus |
| While a button is down, `ui` reports places as if the pressed box had not moved | The canvas remembers where its corner was at the press |
| The focus arrives before the press that caused it, and does not say so | The view follows the focus a millisecond later, and not at all if a press came in between |
| The browser adapter drops modifier keys, Delete, Backspace and shortcuts | [`clotho.js`](../pkg/clotho/web/clotho.js) adds them in front of the unchanged adapter |
| In the browser, a text stays on one line, and a change of the state without an input is not drawn | The example breaks the notice in its sidebar itself, and `refresh` in `clotho.js` sends a resize after opening a file |
| The browser adapter draws twice per wheel event | `clotho.js` hands all wheel events of a frame on as one movement |
| Text fields in the browser are HTML inputs with one font size and color, and lie on top of everything | `clotho.js` lets them follow the zoom and the theme, and cuts away what other nodes cover. Another program can pass its own proportions |
| The browser adapter copies the whole picture once per drawing layer, and `ui` creates far too many layers when many labels are visible, because it remembers only 16 boxes per layer | [`bands.js`](../pkg/clotho/web/bands.js) moves everything to the lowest layer that keeps the picture: 53 layers became 1 in the test graph, and 16 screenshots with and without it are identical |
