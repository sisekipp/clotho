# Design

## Context

Motivation and scope are in [proposal.md](proposal.md). What exists is the [core](../../../pkg/clotho_core/editor.blood) and the [prototype](../../../spikes/canvas/view.blood) with its [report](../../../docs/feasibility.md). From the prototype, the following still applies: placement by the bottom right corner, sharp text by laying out at the zoom level, and at most 16 edges per drawing surface ([its design](../canvas-feasibility/design.md), decisions 1 to 3).

## Goals / Non-Goals

**Goals:**

- An application needs no more than about 60 lines for a first editor of its own.
- All input can be tested without a window.
- The canvas keeps no copy of the graph.

**Non-Goals:**

- A version without `ui`. The terminal gets its own package on the same core later.
- Replaceable gestures and keyboard shortcuts. For now there is one good default.

## Decisions

### 1. The application writes the loop over the nodes

```blood
clotho.canvas(s.flow, mut v, area, { m => Msg.Flow(m) }) { mut v =>
    for n in s.flow.editor.nodes() {
        clotho.node(s.flow, mut v, n) { mut v, n, move look =>
            v.field("name", "Name", n.data.name, ui.FieldSpec {}) { move to => Msg.Rename { id: n.id, to: move to } }
        }
    }
}
```

`clotho.canvas` draws the background, edges, preview and selection rectangle, and receives input. `clotho.node` places a node, draws its handles and leaves out nodes outside the visible area.

Alternative: a single function that loops over the nodes itself and calls back for each node, similar to the [`nodeTypes` of React Flow](https://reactflow.dev/api-reference/react-flow). The compiler refuses that: the callback could keep the borrowed node in the `View`. The visible loop costs one line and in return lets the application leave out individual nodes.

### 2. A single receiver for all input

The canvas attaches exactly one [`on_input`](https://github.com/anomalyco/blood/blob/5e39bf1df33b6f948a10ad29dc8060682bf0233d/pkg/ui/view.blood) to its area. It provides coordinates relative to the canvas, held modifier keys and the click count, and holds on to the pointer during a drag. Clotho calculates from the graph which node, handle or edge was hit, in the order handle, node, edge, empty space.

Controls in nodes get their input from `ui` first. Keys reach the canvas only when it has the focus itself, so not while typing in a text field.

Alternative: `on_drag` for every node and handle, as in the prototype. It lacks the modifier keys, and every node would need receivers of its own.

Mouse movements produce a message only during a gesture. Otherwise every movement would trigger a new frame.

### 3. `Flow<N, E>` holds the core and the gesture

`Flow` consists of the public `editor` and private state: the gesture in progress, the zoom level of the text, colors, view-only mode. `flow.update(msg, cmds, link)` handles a message and returns what has changed. The timer for sharp text runs through `Cmds.scope`, so that the application does not have to know about it.

Dragging uses the core's grouping: `begin` when the click limit is exceeded, `commit` on letting go, `cancel` on Escape. New positions are always calculated from the starting positions, so that rounding errors do not add up.

If the application changes the graph during a gesture, for example because of a message from the network, Clotho checks on every movement whether the nodes involved still exist, and cancels otherwise.

### 4. One function for the rule and the data of an edge

`link` receives both nodes and handles and returns `Option<E>`: data means allowed, `None` means refused. A separate rule could disagree with the creation. During a drag, Clotho asks the same function, discards the data and remembers only the result for the preview. `link` only borrows its arguments and must have no side effects, because it is called often.

### 5. The application converts sizes in a node with `look.px`

`look` contains the zoom level of the text, the real zoom level and whether the node is selected. `look.px(13.0)` gives the size in view points. `Style.scale` alone would be more convenient, but it [makes text blurry on the Mac](../canvas-feasibility/design.md).

Below zoom level 0.3, `look` says that text is no longer readable. Whether to leave it out is up to the application. Our example does.

### 6. Hitting edges

For a click, Clotho first checks the bounding box and then approximates the curve with short straight pieces. This happens only on pressing, not on every movement.

### 7. Speed in Chrome

The order is: measure undisturbed, record GPU time, then change. A known starting point is that the [browser adapter](https://github.com/anomalyco/blood/blob/5e39bf1df33b6f948a10ad29dc8060682bf0233d/pkg/ui/web/js/host.js) draws twice per wheel event. In our own startup file, several events can be combined into one per frame without changing `ui`. A second option is caching unchanged nodes with `begin_memo`.

If the target is still missed, the report names the cause, and the project owner decides whether an issue at Blood or an adjusted target is the next step.

### 8. What was tested and what was not

Run with Blood 0.0.26 on Linux without a window in a throwaway package, with one node next to a sidebar 200 points wide:

| Assumption | Result |
|---|---|
| A generic canvas in its own package draws content defined by the application | works in the form of decision 1 |
| A function with its own loop and a callback per node | four variants refused by the compiler |
| Button in a node | sends the application's message, the canvas receives no press |
| Dragging at a free spot in a node | the canvas receives press, movement and release, relative to its area |
| Backspace after a click on the canvas | reaches the canvas |
| Backspace in a node's text field | changes only the text |

Only read in the source code: modifier keys in `on_input`, `Cmds.scope`, `begin_memo`.

Not yet tested: two canvases in one window, the keyboard in a real browser, and the frame time with custom node content.

## Risks / Trade-offs

- [Custom content costs more frame time than the prototype's boxes] → The example is measured with 500 nodes before all interactions are complete. If it is too slow, the caching from decision 7 comes first.
- [The application forgets `look.px`, and its content does not grow along] → The example and the comments show it throughout.
- [Cmd+Z and Cmd+A already have a meaning in the browser] → Check with a real keyboard in the browser, and suppress the default effect only while the canvas has the focus.
- [`ui` changes with every Blood version] → Everything that touches `ui` is in `pkg/clotho`. The core is not affected.
