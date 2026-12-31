# Design

## Context

Motivation and scope are in [proposal.md](proposal.md). React Flow has [`NodeResizer`](https://reactflow.dev/api-reference/components/node-resizer), [`NodeToolbar`](https://reactflow.dev/api-reference/components/node-toolbar), [`draggable`, `deletable`, `hidden` and `zIndex` for each node](https://reactflow.dev/api-reference/types/node), and [`elevateNodesOnSelect`](https://reactflow.dev/api-reference/react-flow).

Today the core keeps nodes sorted by id, and finds them by binary search. This is also the order in which they are drawn and hit.

## Goals / Non-Goals

**Goals:**

- An application that uses none of this changes nothing and pays nothing.
- One place per setting: what the canvas draws, what it hits and what it saves cannot disagree.

**Non-Goals:**

- One switch for each of React Flow's. `locked` stands for `draggable` and `deletable` together.

## Decisions

### 1. Options are a field of the node

```blood
pub struct Options { pub locked: bool = false, pub hidden: bool = false, pub z: i32 = 0, pub resize: Option<Limits> = .None }
pub struct Limits { pub min: Size, pub max: Option<Size> = .None, pub keep_ratio: bool = false }

s.flow.editor.set_options(id, clotho_core.Options { locked: true, ..n.options })
```

One function and one step of the history for all of them. Like handles, they are saved with the node.

Alternative: *a function that the canvas asks for each node*, like the look of edges. But drawing and handling input both need the answer, so an application would have to pass it in two places.

### 2. Locking binds the user, not the program

`move_node`, `resize_node` and `remove_node` still work on a locked node, because the program knows what it does. The canvas leaves locked nodes out of dragging, arrow keys, Delete and Cut. For this, `remove_selected` skips them, because it stands for what the user does. Dragging a locked node pans the view, as with `view_only`. If only some of the selected nodes are locked, the others move. An edge between a locked and another node can still be deleted, and disappears with the other node.

### 3. A hidden node is there for the program only

It is in `nodes()`, in saved documents and in the history. It is not drawn, not hit, not selected, and not in the minimap, `bounds`, `fit_all` and `arrange`. Hiding a node takes it and its edges out of the selection. An edge shows only if both of its nodes do.

### 4. The order is a number, and the list stays as it is

Nodes are drawn by `z` and then in the order they were added. The list in the core stays sorted by id, so lookups, undo and saved documents do not change. `bring_to_front(ids)` and `send_to_back(ids)` give the nodes new numbers above or below all others, keep the order among them, and are one step of the history. All edges stay below all nodes.

```blood
clotho.canvas(s.flow, mut v, "flow", area, { m => Msg.Flow(m) }) { mut v =>
    clotho.nodes(s.flow, mut v, area, { m => Msg.Flow(m) }) { mut v, n, move look => card(mut v, n, look) }
}
```

`clotho.nodes` replaces the loop that every application writes today. `Flow.order()` returns the ids from bottom to top for those who draw nodes one by one. As long as every `z` is 0, nothing is sorted.

`s.flow.lift_selected = true` draws selected nodes on top without changing the graph. React Flow does this by default. Here it is off, so that existing applications look the same.

### 5. Pull at corners and sides

A selected node with `resize` set shows small squares at its corners. Within a few points of its border, the user can also pull a whole side. A handle for edges wins where both are close. The opposite corner or side stays in place. Moved sides snap to the grid if nodes do.

As with dragging, the graph changes only when the user lets go: this is one step of the history, and Escape needs to repair nothing. Meanwhile, edges, the minimap and the content follow. The content learns its current size from `look.size`, because `n.size` is still the old one. Near the border of the canvas, the view moves along.

The limits bind only the user. A width or height outside of them jumps into them as soon as the user pulls in that direction.

### 6. The toolbar is a box next to a node

```blood
if s.tools_for is .Some(id) { clotho.toolbar(s.flow, mut v, area, id, .Top) { mut v => buttons(mut v, id) } }
```

The application decides when it shows. It is centered on one side of the node, 10 view points away, follows during a drag, and is as large as its content. It is called after the nodes and so lies on top of them. It catches presses in its own area, so nothing below reacts. It is not shown if the middle of that side is outside of the view.

### 7. No size from the content yet

React Flow measures nodes in the browser after drawing them. In Blood, a program draws from its state and learns about the result only through messages, and [`ui`](https://github.com/anomalyco/blood/blob/5e39bf1df33b6f948a10ad29dc8060682bf0233d/pkg/ui/view.blood) has none for a finished layout. Clotho needs the size in its state, for edges, clicks and saving.

Looked at and rejected:

- *Taking the size from an input.* `ui` reports the rectangle of a control with every input. A node would then get its size only once the user touches it.
- *Moving the keyboard focus to each node*, which also reports its rectangle. It would interrupt typing in a text field.
- *Measuring text with `View.measure_text`.* This works only while drawing, and in the browser `ui` assumes the same width for every character.

What works today: the program calculates a size from its data, such as the number of rows, and calls `resize_node` in one group with the change. For everything else, `ui` needs a message with the size of a box.

## What was tested

In a throwaway copy with Blood 0.0.26, without a window:

- A document without `options` loads, and all options have their default.
- A box that ends above a node centers its content on it without knowing its size, and a button in it reacts.
- When the order in which nodes are drawn changes, a text field keeps the keyboard focus and the text typed so far.

Not tested before building: resizing, and what sorting costs with 500 nodes.

## Risks / Trade-offs

- [Every edge now has to look whether its nodes are hidden] → It looks up both nodes already. The frame times with 500 nodes are measured again.
- [The squares take a part of small nodes away from dragging] → They never take more than a quarter of the width or height, the same rule as for handles.
- [A loop over `editor.nodes()` draws in the old order] → Clicks would then hit another node than the one on top. The documentation of `z` says so, and both examples use `clotho.nodes`.
- [Once a node was moved in the order, all of them are sorted and compared for every frame] → About 1 ms more with 500 nodes in WebAssembly.
- [`z` grows with every `bring_to_front`] → It has room for two billion of them, and a node that is on top already gets no new number.
