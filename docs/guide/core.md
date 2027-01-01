---
title: The graph on its own
description: Use the graph without a screen, for tests, servers and command line tools.
section: Build
order: 110
---

[`clotho_core`](../../pkg/clotho_core) holds the graph without drawing it. It is the same `editor` that is in every `Flow`, so a program without a
screen can build, check, arrange and [save](saving.md) graphs, and your tests need no window.

```blood
let e = clotho_core.Editor.new<Task, ()>()
let load = add(mut e, "load", 0.0)?
let clean = add(mut e, "clean", 200.0)?
let _ = e.connect(.{ node: load, handle: OUT }, .{ node: clean, handle: IN }, ())?
e.remove_node(clean)?
let _ = e.undo()
```

The [full example](../../examples/core/tour.blood) has the function `add` and a little more:

```console
$ blood run examples/core/cli
built:   load(0, 0) clean(200, 0) plot(400, 0), edges: 2
refused: Rejected.WrongDirection
dragged: load(0, 0) clean(200, 0) plot(500, 100), edges: 2
removed: load(0, 0) plot(500, 100), edges: 0
undone:  load(0, 0) clean(200, 0) plot(400, 0), edges: 2
```

## Going through a graph

`nodes()` and `edges()` list everything, in the order in which it was added. `node(id)` and `edge(id)` find one, or `None` if it is gone:

```blood
fn after(e: clotho_core.Editor<Task, ()>, id: clotho_core.NodeId) -> Vec<str> {
    let names: Vec<str> = []
    for x in e.edges() {
        if x.from.node != id { continue }
        if e.node(x.to.node) is .Some(n) { names.push(n.data.name.clone()) }
    }
    names
}
```

## How fast it is

With 10,000 nodes and 12,000 edges on a Mac mini with M4, moving a node took at most 0.002 milliseconds and connecting two at most 0.2. The
[report](../core.md) has all measurements.
