# Design

## Context

Motivation and scope are in [proposal.md](proposal.md). React Flow has [four built-in shapes](https://reactflow.dev/api-reference/types/builtin-edge), [arrowheads](https://reactflow.dev/api-reference/types/marker-type), an `animated` flag, [labels](https://reactflow.dev/api-reference/components/edge-label-renderer) and [reconnecting](https://reactflow.dev/examples/edges/reconnect-edge).

`ui` draws straight lines, curves and arcs. It also draws triangles, but its [browser renderer](https://github.com/anomalyco/blood/blob/5e39bf1df33b6f948a10ad29dc8060682bf0233d/pkg/ui/web/js/render.js) leaves them out.

## Goals / Non-Goals

**Goals:**

- One line in the application is enough for arrowheads everywhere.
- What one sees is what one can click, whatever the shape.
- 500 nodes and 600 edges with arrowheads stay within the frame time goal.

**Non-Goals:**

- Matching the options of React Flow one by one.

## Decisions

### 1. A closure gives each edge its look

```blood
clotho.canvas_with(s.flow, mut v, "flow", area, { m => Msg.Flow(m) }, { e =>
    clotho.EdgeLook { shape: .Step, end: .Filled, ink: if e.data.broken { .Some(t.error) } else { .None } }
}) { mut v => … }
```

`clotho.canvas` stays as it is and means `{ _ => clotho.EdgeLook {} }`. The look is worked out while drawing, so it can depend on anything the application knows, such as the theme, and there is nothing to keep up to date or to save.

Alternatives:

- *A function stored in `Flow`.* Blood stores only functions that capture nothing, and the browser build then does not compile at all, because the state may not hold a function there.
- *A look stored in every edge.* Then it would be part of the saved file and of the history, and changing the theme would mean changing the graph.

### 2. The canvas finds the edge under a press, not `update`

The shape decides whether a click hits, but `Flow.update` does not know the closure. So the canvas looks for the edge when the press arrives and puts it into the message. Panes over nodes need no edge.

### 3. Arrowheads are strokes

An open arrowhead is two lines. A filled one is three: each side of the triangle moved inward by half of the radius of its inner circle, and as thick as that radius. Together they cover the triangle without a hole.

The tip touches the outside of the handle, because the handle lies above the edge and would hide it. The line ends inside the arrowhead, so its square end does not show. On a straight edge the arrowhead points along the line, on all others along the side of the handle.

Arrowheads have the color of the edge, also when it is selected.

### 4. Moving pulses instead of moving dashes

`ui` can let a [part of a stroke slide along it](https://github.com/anomalyco/blood/blob/5e39bf1df33b6f948a10ad29dc8060682bf0233d/pkg/ui/canvas.blood) without the application drawing again. `flowing: true` uses this: thicker pieces move over the line toward the target. A curve consists of up to 16 pieces, and one pulse runs along each.

The moving dashes of React Flow are not possible this way, because the pattern of the dashes cannot be shifted. Drawing everything again for every frame would work, and would cost 500 nodes most of the frame time without anyone touching the graph.

### 5. Labels are drawn by the application, like nodes

```blood
for e in s.flow.editor.edges() {
    clotho.edge_label(s.flow, mut v, area, e, look_of(e), .{ w: 60.0, h: 22.0 }, { m => Msg.Flow(m) }) { mut v, e, move look => … }
}
```

A label has a size in world units, sits with its center in the middle of the edge, and grows with the zoom like a node. Called before the nodes, it lies below them. A press on a label selects its edge; buttons in it work as in nodes. With buttons, a label also does most of what React Flow's [edge toolbar](https://reactflow.dev/api-reference/components/edge-toolbar) does, except that it grows and shrinks with the zoom.

The size is given and not measured, as with nodes, because `ui` knows the size of a content only after layout.

### 6. Only selected edges can be reconnected

At a handle, a drag starts a new edge today, and many edges can share one handle. So a drag at a handle moves an existing edge only if that edge is selected; otherwise everything stays as it is. If several selected edges end there, the one added last moves.

While dragging, the edge shows from its other end to the pointer. Letting go over a possible handle moves the end there, as one step of the history. Letting go elsewhere, or Escape, leaves the edge as it was. React Flow leaves this to the application, but deleting an edge by missing a handle would be an unpleasant surprise as a default.

In the core this is `e.reconnect(id, from, to)`. It follows the rules for new edges, does not count the edge itself as a duplicate, and keeps id and data. The application's rule from `Flow.update` is asked as well; the data that it returns is not used.

## What was tested

In a throwaway copy with Blood 0.0.26, in Chromium on Linux:

- Steps with rounded corners, straight dashed lines, open and filled arrowheads, a color of its own and moving pulses look as described above.
- Pulses move without any input.
- The closure compiles for drawing and in the handler for input, in the native and in the WebAssembly build. A function stored in `Flow` does not compile in the browser build.
- A label can be placed in the middle of an edge.

Not tested: speed with 600 arrowheads or labels, and the picture on the desktop.

## Risks / Trade-offs

- [600 arrowheads are up to 1,800 more strokes, and Chrome needs up to 9.4 of 10 ms per frame when panning with names] → Measure early (task 2.3). Below a size at which arrowheads can be made out, they are left out.
- [Pulses keep the display busy as long as they are visible] → Off by default, and the documentation says so.
- [Pulses move even if the system asks for reduced motion, because `ui` does not stop them and does not tell the canvas about the setting] → The documentation says so. An application that knows the setting can leave `flowing` out.
- [Dashes start anew at each piece of a curve, so a gap can be longer or shorter there] → Accepted. The dashes are meant to tell edges apart.
- [An application uses different looks for the canvas and the label] → The label then sits beside the edge. The documentation shows one function for both.
