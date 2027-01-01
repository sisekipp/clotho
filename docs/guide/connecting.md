---
title: Handles and rules
description: Where edges may begin and end, and how your program decides about each one.
section: Build
order: 30
---

Edges run from a **source** to a **target**. Both are handles, which you name when you add a node:

```blood
fn handles_of() -> Vec<clotho_core.Handle> {
    [
        .{ id: 1, kind: .Target, side: .Left, along: 0.3 }
        .{ id: 2, kind: .Target, side: .Left, along: 0.7 }
        .{ id: 3, kind: .Source, side: .Right }
    ]
}
```

- `id` is a number of your choice. It has to be unique within the node.
- `side` is `.Left`, `.Right`, `.Top` or `.Bottom`.
- `along` says where on this side: 0 is the beginning, 1 the end, and the middle is the default.

To give a node other handles later, call `s.flow.editor.set_handles(id, handles)?`.

## Your rule

The last argument of `Flow.update` decides about each new edge. It gets both nodes and both handles, and returns the data for the edge, or
`None` to refuse it:

```blood
fn connect_by_kind(mut s: State, m: clotho.Msg, mut cmds: ui.Cmds<Msg>) {
    // Handles 1 and 3 carry numbers, 2 and 4 carry texts. Only the same may be connected.
    let _ = s.flow.update(m, mut cmds, { m => Msg.Flow(m) }) { _from, source, _to, target =>
        if source.id % 2 == target.id % 2 { .Some(Wire { name: "", broken: false, busy: false }) } else { .None }
    }
}
```

Clotho asks often while somebody drags a new edge, to show which handles fit. So the rule must not change anything.

## What is always refused

Whatever your rule says, an edge never

- runs from a target or to a source,
- exists twice between the same two handles,
- leads from a node to itself, unless you call `s.flow.editor.allow_self_links(true)`.

Circles over several nodes are allowed. If your program cannot handle them, refuse them in your rule.

## Connecting in your own code

`connect` returns the id of the edge, or says why not:

```blood
fn connect_two(mut s: State, a: clotho_core.NodeId, b: clotho_core.NodeId) {
    let wire = Wire { name: "wool", broken: false, busy: false }
    let _ = s.flow.editor.connect(.{ node: a, handle: 3 }, .{ node: b, handle: 1 }, move wire) catch { why => { s.said = "$why"; return } }
}
```

It does not know the rule that you gave to `update`. `connect_if` takes one.
