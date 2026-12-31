# Design

## Context

Motivation and scope are in [proposal.md](proposal.md). In React Flow, a node becomes a [child of another one with `parentId`](https://reactflow.dev/learn/layouting/sub-flows). Its position is then relative to the parent, `extent: 'parent'` keeps it inside, and edges of such nodes lie above other nodes.

In Clotho, all edges lie below all nodes, and [options](../../../pkg/clotho_core/graph.blood) say what the user may do with a node.

## Goals / Non-Goals

**Goals:**

- The user can make sense of groups without a word from the application: drag in, drag out, move, delete.
- An application that has no groups pays nothing.

**Non-Goals:**

- A graph inside of a node, with a view of its own.

## Decisions

### 1. A node names its group, and positions stay absolute

```blood
s.flow.editor.set_options(id, clotho_core.Options { group: .Some(clotho_core.Group { title: 28.0 }), ..n.options })
s.flow.editor.set_parent(child, .Some(id))
```

`Node.parent` is the group that the node is in. The core refuses a parent that is no group, and circles.

React Flow's positions are relative to the parent. Then moving a group changes one number, but everything else has to add up the positions of all groups around a node: edges, clicks, the minimap, the layout, and every application that reads a position. It would also have to convert the position whenever a node changes its group. Here, `at` always is a place in the world, and `move_node` moves the content along, in the same step of the history.

### 2. The canvas draws the box of a group, and the application its title

Edges must lie above the box of a group, or those inside of it would not show. But the canvas draws edges before the content of nodes. So it draws the boxes itself, before the edges, in `colors.group` and `colors.group_border`. The application draws only the title, a strip at the top that is as wide as the group and `title` high, in the same function as its nodes.

That the content is limited to a strip also saves time. `ui` gives a press to the topmost button or field, and a node without one lets it through to the node below. To prevent this, the canvas puts a pane under every node that lies on another one. Panes for 500 nodes add more than a third to the time for a frame, see [below](#what-was-tested). With the strip, only nodes that touch a title need one.

Alternative: *a second function for what is below the edges.* More freedom, but every application with groups would need it, and the panes would still be necessary.

### 3. The order

From bottom to top: groups, edges, all other nodes. A group lies directly below its content, and the order of `z` applies among the nodes that are in the same group. `bring_to_front` moves a group together with its content. An ordinary node therefore always lies above every group, also when it is not in it.

Clicks follow the same order: a node, then an edge, then a group.

### 4. Dragging in and out

When the user lets go of dragged nodes, those that are not `confined` go into the innermost group that holds the pointer, or out of all groups. While dragging, this group is shown in the color of the selection. A group cannot go into itself. The change of the group is part of the same step of the history as the movement. `s.flow.regroup = false` switches this off.

The pointer decides, not the area of the node: it is what the user looks at, and all dragged nodes go to the same place.

If a selected node is in a selected group, it moves once and stays in it. Dragging the free area of a group moves the group. With Shift it draws a selection rectangle, because a large group can fill the whole view.

A `confined` node stops at the border of its group, below the title. If it is larger than the group, it does not move.

### 5. Hiding, locking, deleting

- Hiding a group hides its content. The options of the nodes inside do not change, so they are as before when the group shows again.
- Locking a group affects only the group. The nodes inside can still be moved, and dragged out.
- Deleting a group deletes its content. If the user deletes it, locked nodes inside stay, as everywhere else, and move out into the next group around it. `ungroup` removes only the group.
- A locked node inside a group moves along with it.

### 6. The automatic layout works from the inside out

`arrange` lays out the content of each innermost group, gives the group the size of the result plus a margin and the title, and then treats it as one node. An edge into a group counts for the group itself on the outside.

The limits for resizing do not apply, because they bind the user and `arrange` is called by the program.

### 7. Copying and saving

Copying a group copies what is in it. A copied node whose group is not copied is in no group. Documents name the parent by its id, and loading checks the same rules as `set_parent`.

## What was tested

Before building, in WebAssembly under Node on Linux, with 500 nodes and 600 edges: a frame while panning takes 6.5 to 7.2 ms (median). If each node gets a pane, it takes 9.3 to 9.8 ms.

After building: see [Groups](../../../docs/canvas.md#groups).

## Found while building

- The pull at the left or top side of a group must not move its content. `set_rect` changes place and size without it, and the canvas uses it for resizing.
- Checking every node against all others cost up to 3 ms with groups. The canvas now collects what lies below while it draws, in the order of drawing.
- Where two groups overlap, the title of the lower one shows through the upper one. To hide it, the canvas would have to draw a box above the edges.

## Risks / Trade-offs

- [Finding the order of nested groups costs time in every frame] → Without groups, it is skipped. With groups, it is measured with 500 nodes in 25 groups before it is documented.
- [An ordinary node cannot lie below a group] → Accepted. Otherwise edges would have to be drawn between any two nodes, and `ui` needs a drawing surface for each such layer.
- [Users drop nodes into groups by accident] → The group lights up first, and one undo takes back both.
- [`move_node` now changes more than one node] → Only if the node is a group, which no existing program has.
