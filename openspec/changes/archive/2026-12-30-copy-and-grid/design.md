# Design

## Context

Motivation and scope are in [proposal.md](proposal.md). React Flow draws a [background](https://reactflow.dev/api-reference/components/background) of dots, lines or crosses with a gap of 20, and has [`snapToGrid` and `snapGrid`](https://reactflow.dev/api-reference/react-flow) for snapping while dragging. Copying and pasting is not part of its component, only of an example.

Clotho already has a value for a part of a graph: the [`Document`](../../../../pkg/clotho_core/document.blood) that saving and loading use.

## Goals / Non-Goals

**Goals:**

- Copying works without any code in the application.
- The grid costs no noticeable frame time.

**Non-Goals:**

- Replacing the clipboard of the system.

## Decisions

### 1. A copy is a document

```blood
let part = e.copy_selected()                          // Document<N, E> with the selected nodes and the edges between them
let ids = e.paste(part, .{ x: 20.0, y: 20.0 })?       // the new ids, in the order of the nodes in the document
```

This way an application can turn a copy into text, keep it as a template, or change it before pasting, with what is already there. `paste` checks the document with the same rules as `load`, gives everything new ids, connects the new edges to the new nodes, and adds all of it as one step of the history. `paste_if` additionally asks the application's rule, like `load_if`.

Edges are copied if both ends are, whether they are selected or not. An edge that leads out of the selection is left out, because a target usually belongs to one place in the graph.

If the application's data holds ids of other nodes, they still point to the originals. The returned ids let the application correct that.

### 2. The canvas remembers one copy

Cmd/Ctrl+C puts the document into `Flow`. The clipboard of the system stays untouched: Blood uses it for text fields, but [reading and writing it](https://github.com/anomalyco/blood/blob/5e39bf1df33b6f948a10ad29dc8060682bf0233d/pkg/ui/slab/field.blood) needs the handle of the window, which an application's message handler does not get. In the browser it would also need its own way through `app.js`.

The price: `Flow.update` needs data that can be cloned, also in applications that never copy. Alternative: leave the shortcuts to the application. Then every application would write the same code.

### 3. Pasting goes next to the original, and never out of sight

The first paste is shifted by one grid step to the right and down (20 world units without a grid), the next one by two, so that copies do not hide each other. If nothing of the copy would then be visible, for example after panning away, it is centered in the view.

Pasting at the pointer would be closer to the hand, but the canvas gets no movements without a gesture on purpose: asking for them would cost a pass over the canvas each.

### 4. Grid and snapping share one setting

```blood
s.flow.grid = .Some(clotho.Grid { gap: 20.0, look: .Dots, snap: true })
```

So what one sees and what nodes snap to cannot differ. `look` is `.Dots`, `.Lines` or `.Hidden`. Without a grid the canvas is as before. It is a setting and not a part called in the body, like the minimap, because it lies below the edges, which the canvas draws first.

### 5. A row of dots is one dashed line

A [drawing surface holds 256 strokes](https://github.com/anomalyco/blood/blob/5e39bf1df33b6f948a10ad29dc8060682bf0233d/pkg/ui/canvas.blood), and a window can show thousands of dots. A dashed line with a dash as long as it is wide looks like a row of dots, so one stroke per row is enough. It begins at a grid point, so the dashes sit on the grid.

If the points come closer than 12 view points when zooming out, every second row and column is left out, and so on. So the grid neither turns gray nor gets expensive. What remains visible is always a part of the real grid.

### 6. The node under the pointer snaps, the others keep their distance

While dragging, the top left corner of the node that was pressed goes to the nearest grid point, and all others move by the same amount. A group that is not on the grid thus keeps its shape. If every node snapped on its own, their distances would jump during the drag.

The preview shows the snapped position. If that is where the node started, nothing changes and there is no step in the history.

## What was tested

In a throwaway copy with Blood 0.0.26:

- Dots from dashed lines look right in Chromium on Linux at zoom 1 and after zooming out, and stay in place relative to the nodes while panning.
- With 500 nodes, frames took the same time with and without the grid within the variation of the measurement (panning 53.5 and 54.2 ms, zooming 72.1 and 77.1 ms). This was without a graphics card, so the numbers only serve for comparing.
- Cmd+C, X and V reach a canvas that has the keyboard, in `ui` without a window.
- All packages compile when `Flow.update` requires data that can be cloned.

Only read in the source: that a text field with the keyboard handles these shortcuts itself. Not tested: the picture on the desktop, and the shortcuts in a real window on the Mac.

## Risks / Trade-offs

- [In the browser, Ctrl+C must still copy selected text of the page around the canvas] → `app.js` passes the keys on only if the canvas has the keyboard and no text field does.
- [Users expect a copy to reach another window] → The documentation says that it does not. An application can turn `copy_selected` into text and offer it in its own way.
- [Many visible lines at a small gap on a large screen] → At least 12 view points between them; a 4K screen then needs about 500 lines in two surfaces.
