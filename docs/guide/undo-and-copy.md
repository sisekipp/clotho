---
title: Undo, copy and paste
description: Make several changes one step, and use copies as templates.
section: Build
order: 80
---

## Undo and redo

Every change through `flow.editor` can be undone, whether a person or your program made it. The shortcuts work without any code. For buttons,
there are `undo()` and `redo()`, and `can_undo()` and `can_redo()` tell whether they would do something.

If your program changes several things at once, make them one step:

```blood
fn add_pair(mut s: State) fails { clotho_core.BadNode, clotho_core.Rejected, clotho_core.GroupOpen } {
    s.flow.editor.begin()?
    defer { let _ = s.flow.editor.commit() }
    let a = s.flow.editor.add_node(.{ x: 0.0, y: 0.0 }, .{ w: 120.0, h: 40.0 }, [.{ id: 1, kind: .Source, side: .Right }], "spin")?
    let b = s.flow.editor.add_node(.{ x: 200.0, y: 0.0 }, .{ w: 120.0, h: 40.0 }, [.{ id: 1, kind: .Target, side: .Left }], "weave")?
    let _ = s.flow.editor.connect(.{ node: a, handle: 1 }, .{ node: b, handle: 1 }, Wire { name: "", broken: false, busy: false })?
}
```

`cancel()` in place of `commit()` takes back everything since `begin()`.

The last 200 steps are kept. `set_undo_limit` changes that, and zero turns undo off. What can be undone is not saved with the graph, and the view
and the selection are no steps of their own.

## Copying and pasting

The shortcuts work without any code. The copy stays inside the canvas, so it does not reach another window.

In your own code, a copy is a document like a [saved graph](saving.md), which you can keep as a template or change first. `paste` moves it, adds
it as one step for undo, and returns the new nodes in the order of the document:

```blood
let part = s.flow.editor.copy_selected()
let ids = s.flow.editor.paste(move part, .{ x: 20.0, y: 20.0 })?
```

If the data in your nodes names other nodes, use these ids to correct it.
