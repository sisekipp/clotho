# Design

## Context

Motivation and scope are in [proposal.md](proposal.md). In React Flow, [Tab reaches nodes and edges, Enter or Space selects, Escape clears the selection, and arrow keys move selected nodes](https://reactflow.dev/learn/advanced-use/accessibility). Names are English texts that the application can replace, and moving a node is announced.

Clotho already moves selected nodes with the arrow keys and has shortcuts for everything else. What is missing is a way to a node.

`ui` builds the tree for screen readers itself, on macOS, on Windows and in the browser, where every control becomes an HTML button or input. It also draws the ring around what has the focus. A box takes part if it reacts to input.

## Goals / Non-Goals

**Goals:**

- Whoever cannot use a pointer can read a graph, select, move and delete in it.
- An application gets this without doing anything, and good names with one function.

**Non-Goals:**

- A list or table as a second view of the graph. An application can draw one from the same data.

## Decisions

### 1. Every visible node is one stop

The canvas puts an invisible box of the size of the node under the content of each visible node. It can have the focus, it has the name, and it tells whether the node is selected. It is declared right before the content, so Tab goes from a node to its fields and then to the next node.

Order is the order in which the program draws nodes, which is the order they were added in. After `bring_to_front`, a node comes last.

This box also replaces the pane that the canvas puts under nodes that lie on others, see [Groups](../groups/design.md#2-the-canvas-draws-the-box-of-a-group-and-the-application-its-title). The box of a group has to lie below the edges, so its stop is drawn there too.

Alternative: *only one stop for the whole canvas, and arrow keys inside.* Cheaper, but the controls in nodes are stops of their own already, and a screen reader could not list the nodes.

### 2. Edges are stops only at the node that has the focus

The visible edges that start or end at this node follow after its content. With all 600 edges as stops, as in React Flow, nobody would get through a graph with Tab. While the focus is on an edge, the edges of the same node stay reachable.

An edge label that reacts to the pointer is a stop in `ui` in any case, before the nodes. It gets the name of its edge, and selecting works there too. The edge is a stop again at its node, because the canvas cannot tell there whether a label was drawn.

### 3. Selecting is a step of its own

Focus alone does not change the selection. Enter or Space selects only the node or edge, and with Cmd, Ctrl or Shift adds or removes it. Escape clears the selection if a node or edge has the focus and nothing is in progress. Everything else works as after a click: arrow keys, deleting, copying, undo.

After the focused node or edge is deleted, the canvas has the focus, so that undo works at once.

### 4. Off-screen nodes: go in a direction

Tab covers only what is visible, because only that is drawn. Cmd/Ctrl with an arrow key goes from the focused node, or else from the middle of the view, to the nearest shown node in that direction, and moves the view until it is visible. Nodes that lie rather sideways count as further away. The keys are in `s.flow.keys` like the others.

Tab does the same with a node that is partly outside. React Flow does this as well with `autoPanOnNodeFocus`. A click never moves the view.

### 5. Names come from the application

```blood
s.flow.name_nodes({ n => title(n) })
```

The canvas remembers the names until the next call. A node without one is called "Node 3". An edge is called "Edge from Number to Sum", made from the names of its nodes. These texts, those of the buttons and those of the announcements are in `s.flow.words`, in English, and can be replaced to translate them.

This plan first had a function `nodes_with` that asks for the name of every node while drawing. But the boxes of groups and the labels of edges are drawn elsewhere and need names too. A function in `Flow` would have solved that, but Blood cannot keep a state with a function in it between two calls from the browser.

Alternative: *the canvas takes the first text in a node.* It is often a number or empty, and the content is not drawn yet when the name is needed.

### 6. The canvas writes announcements, the application speaks them

`s.flow.take_announcement()` returns a text after the user moved nodes with the keyboard, deleted something, or undid it. How it is spoken depends on where the program runs:

- In the browser, the page puts it into a live region, as the example does. Blood's adapter has a function for that, but starts by itself and does not hand it out.
- On the desktop, a program that opens its window itself can call `Window.a11y_announce`. With `ui.run`, as in the examples, it has no access to the window. There, a screen reader still reads names and the selection, but not where a node was moved.

### 7. No connecting with the keyboard yet

React Flow has none either. It needs a way to pick two handles, and handles have no names today. An application can offer it with what there is, for example a button "Connect" that calls `editor.connect` for two selected nodes.

## What was tested

Before writing this plan, in a throwaway copy with decision 1, and 500 nodes and 600 edges.

In Chromium, Tab goes from node to node through the fields, Enter and Space select, and the HTML buttons have the name and tell the selection. 95 of the 97 tests of the canvas pass. One fails because the stop of a group lay above edges, which decision 1 avoids. The other checks an exact position after dragging and has to be looked into.

Program time per frame in WebAssembly under Node on Linux, median / 95th percentile, all 500 nodes visible:

| | Now | With a stop per node |
|---|---|---|
| Pan | 6.7 / 10.4 ms | 8.3 / 12.6 ms |
| Drag a node | 7.3 / 10.7 ms | 9.4 / 13.6 ms |

In headless Chromium without a GPU, the 500 HTML buttons and the stops together add about 3 to 6 ms of work per frame. How much it is on a real screen has to be measured.

After building: see [Keyboard and screen reader](../../../docs/canvas.md#keyboard-and-screen-reader).

## Found while building

- Moving the focus to a node outside of the view works, because `ui` waits for the next drawing if the target is not there yet.
- `ui` brings the focus before the press that caused it. So the view follows a millisecond later, unless a press came in between.
- While a button is down, `ui` reports places relative to where the box was at the press. The canvas remembers its own corner from that moment.
- A node with the focus, or one that took a press, is drawn also outside of the view. Otherwise both would be lost.

## Risks / Trade-offs

- [Every frame costs about a quarter more with 500 visible nodes] → Measured on the Mac before it is documented. If Chrome no longer keeps to 16.7 ms, stops are left out below the zoom at which names disappear. `focusable = false` brings back the time of today.
- [Tab takes long to leave a large graph] → The same as in React Flow. Shift+Tab, or one click outside of the canvas.
- [Names cannot be checked by a test alone] → Tests check the names. Whether VoiceOver reads them well has to be tried by hand on the Mac.
