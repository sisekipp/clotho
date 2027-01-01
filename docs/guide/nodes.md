---
title: Nodes
description: Add and change nodes, draw them, and decide what people may do with them.
section: Build
order: 10
---

A node has a place, a size, handles, options and your data. Clotho never looks into the data.

## Adding and changing

Everything goes through `flow.editor`. It refuses what would break the graph, and remembers every change for undo:

```blood
fn change_nodes(mut s: State) fails { clotho_core.BadNode, clotho_core.UnknownNode } {
    let id = s.flow.editor.add_node(.{ x: 40.0, y: 80.0 }, .{ w: 160.0, h: 56.0 }, [
        .{ id: 1, kind: .Target, side: .Left }
        .{ id: 2, kind: .Source, side: .Right }
    ], "spin")?
    s.flow.editor.move_node(id, .{ x: 60.0, y: 80.0 })?
    s.flow.editor.resize_node(id, .{ w: 200.0, h: 56.0 })?
    s.flow.editor.set_node_data(id, "weave")?
    s.flow.editor.remove_node(id)?
}
```

The place is that of the top left corner, in world units: one unit is one point at zoom 1. An id stays the same for as long as the node
exists, also after saving and loading. With a removed node, its edges go too.

## Drawing

`clotho.nodes` calls your function for every node that is in view. Draw with everything that Blood's
[`ui`](https://github.com/anomalyco/blood/blob/v0.0.30/pkg/ui/README.md) offers: texts, fields, buttons, drawings.

The `look` that you get says how the node shows:

| | |
| --- | --- |
| `look.px(8.0)` | Turns a length into one that grows with the zoom. Use it for every size inside of a node. |
| `look.zoom` | The zoom, for decisions such as leaving out text that nobody could read |
| `look.selected` | Whether the node is selected |
| `look.size` | Its size in world units, also while somebody is resizing it |

A node does not grow with its content. Blood's `ui` [would have to report sizes first](../../openspec/changes/node-options/design.md#7-no-size-from-the-content-yet).

In a graph with hundreds of nodes, draw less when they are small. Leaving out everything inside below a zoom of 0.3 saves most of the work.

## Resizing, locking, hiding

Every node has options. They can be undone and are saved with the graph:

```blood
s.flow.editor.set_options(id, clotho_core.Options { locked: true })?    // the user cannot move, resize or delete it
s.flow.editor.set_options(id, clotho_core.Options { hidden: true })?    // it and its edges do not show
s.flow.editor.set_options(id, clotho_core.Options {                     // the user can pull at its corners and sides
    resize: .Some(clotho_core.Limits { min: .{ w: 120.0, h: 60.0 } })
})?
let _ = s.flow.editor.bring_to_front([id])?                             // or send_to_back
```

To change one option and keep the others, write `Options { locked: true, ..n.options }`. `Limits` can also have a `max`, and with
`keep_ratio: true` the proportions stay.

Locking binds the user only: your program can still move the node, and so does [automatic layout](layout.md).

With `s.flow.lift_selected = true`, selected nodes lie on top without a change to the graph. With `s.flow.view_only = true`, people can pan,
zoom and select, but change nothing.

## A toolbar

A toolbar next to a node keeps its size at every zoom. Call it after `clotho.nodes`, for as long as it should show:

```blood
clotho.toolbar(s.flow, mut v, area, id, .Top) { mut v =>
    v.button("remove", "Remove", Msg.Remove { id })
}
```
