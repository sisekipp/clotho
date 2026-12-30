# Design

## Context

Motivation and scope are in [proposal.md](proposal.md). The parts build on the [canvas](../../../../pkg/clotho/view.blood) and the [core](../../../../pkg/clotho_core/editor.blood). React Flow offers a [minimap](https://reactflow.dev/api-reference/components/minimap) and [controls](https://reactflow.dev/api-reference/components/controls) as components inside the canvas, and for layout [recommends other libraries](https://reactflow.dev/learn/layouting/layouting). There is no such library for Blood.

## Goals / Non-Goals

**Goals:**

- One line of code per part.
- The minimap must not cost the canvas its frame rate.

**Non-Goals:**

- Perfect layouts. The goal is a readable start that people can adjust by hand.

## Decisions

### 1. The parts are called inside the canvas

```blood
clotho.canvas(s.flow, mut v, "flow", area, { m => Msg.Flow(m) }) { mut v =>
    for n in s.flow.editor.nodes() { /* clotho.node as before */ }
    clotho.minimap(s.flow, mut v, area, .BottomRight, { m => Msg.Flow(m) })
    clotho.controls(s.flow, mut v, area, .BottomLeft, { m => Msg.Flow(m) })
}
```

Called after the nodes, they lie on top. The corner is a value, the distance to the edge is fixed. Their messages are variants of `clotho.Msg` and go through `Flow.update` like all others, so the application needs no code for them.

Alternative: switches in `Flow`, with which the canvas draws the parts itself. That hides where something comes from, and an application could not put its own elements between them.

### 2. The minimap draws nodes as thick lines

`ui` has no surface for many small rectangles, and one box per node would add 500 boxes and their layout to every frame. A line that is as thick as the node is high looks the same. A [drawing surface holds 256 lines](https://github.com/anomalyco/blood/blob/5e39bf1df33b6f948a10ad29dc8060682bf0233d/pkg/ui/canvas.blood), so 500 nodes need two. The triangles that `ui` also offers are no alternative: the [browser adapter](https://github.com/anomalyco/blood/blob/5e39bf1df33b6f948a10ad29dc8060682bf0233d/pkg/ui/web/js/render.js) does not draw them.

A node is at least 1.5 points large, so that it does not disappear. The minimap shows the box around all nodes and the visible part. The visible part is a frame on top.

### 3. The scale stays fixed during a drag in the minimap

The minimap also shows the visible part, so its scale depends on the view. If it followed during a drag, the view would run away from the pointer. The gesture therefore remembers the section of the world it began with, like dragging nodes remembers the start.

A press outside of the visible part first centers the view there, and the drag continues from that point.

### 4. Controls zoom in steps of 1.2 and draw their own signs

They use the existing `Viewport.zoomed` and `Editor.fit_all`. The signs are lines, because the browser adapter does not draw the icons of `ui`. The lock switches the public `view_only`, so a button of the application and the one in the bar always agree.

"Arrange" is not in the bar: direction and distances are up to the application, and the core knows no window.

### 5. The layout belongs in the core

```blood
s.flow.editor.arrange(clotho_core.Layout { direction: .Right, gap: 40.0, layer_gap: 80.0 })
```

It needs only positions, sizes and edges, no `ui`. That way it can be tested without a window and used later in the terminal. It returns whether something has changed, like `undo`.

The method is the usual one for directed graphs ([Sugiyama and others](https://en.wikipedia.org/wiki/Layered_graph_drawing)), in its simple form:

1. Split the graph into connected parts and handle each on its own.
2. Break cycles with a depth-first search: an edge that leads back counts as reversed.
3. Give each node the layer after its furthest predecessor.
4. Order the nodes in each layer by the average position of their neighbors, in four passes up and down, and keep the order with the fewest crossings. Edges over several layers get placeholders in between.
5. Place each node as close to the average of its neighbors as the distances allow.
6. Put the parts next to each other and move everything so that the top left corner of the graph stays where it was.

Steps 4 and 5 take into account where on the node an edge attaches. Otherwise, the nodes in front of a node with two inputs could stand in the wrong order, although no edge crosses between the layers. Handles on a side that does not face another layer count for the order only: used for the position, they would turn a chain into a staircase.

With equal values, the order of the graph decides. Calculations use only basic arithmetic, so desktop and browser get the same result.

All moves happen in one group of the history. If the application has already opened a group, they become part of it, as with a drag.

Alternative: [dagre](https://github.com/dagrejs/dagre) or [ELK](https://eclipse.dev/elk/) in the browser. They are not available on the desktop, and the two builds would differ.

### 6. What was tested and what was not

Run with Blood 0.0.26 on Linux without a window, in a throwaway copy of the canvas tests, with a box of 160 by 120 points and a button on top of the nodes:

| Assumption | Result |
|---|---|
| A press, movement and release over the box go to it, not to the node below | works, with coordinates relative to the box |
| A drag that leaves the box continues to report to it | works |
| The wheel over the box goes to it, the canvas does not zoom by itself | works |
| A button on top of the canvas sends its own message | works, the canvas receives no press |
| Empty space next to the box still pans the canvas | works |
| 500 thick lines in two drawing surfaces | all are handed to the renderer |

Only read in the source code: the browser adapter draws neither triangles nor icons.

At the time of planning, what the minimap costs in Chrome, how the lines look at small sizes, and how long the layout takes for 500 nodes were still untested. The results are in [docs/canvas.md](../../../../docs/canvas.md#minimap-buttons-and-layout).

## Risks / Trade-offs

- [The minimap costs too much with 500 nodes] → It is measured right after it can draw, before the gestures. If needed, it caches its picture while neither nodes nor view change.
- [The minimap covers nodes in small canvases] → The application decides whether to call it, and can make that depend on `area`.
- [Many layers with placeholders make the layout slow] → A time limit in the tasks: 100 ms for 500 nodes and 600 edges on the reference device.
- [New variants in `clotho.Msg` break applications that match on it completely] → There are no promises about API stability yet. The README mentions it.
