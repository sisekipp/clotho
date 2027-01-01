---
title: Your first editor
description: Two nodes, then your own data, your own rules, and an editor for a plan of tasks.
section: Start here
order: 3
---

At the end of this guide you have an editor for a plan of tasks, in a window. It takes about 100 lines of
[Blood](https://github.com/anomalyco/blood). You need to have written a little Blood before; `blood guide` is a good start.

![Three nodes named spin, weave and new, connected by lines. Each has a text field and a button. The button of spin says Done in gray, the others say To do.](../media/guide.png)

Clotho has to be [installed](installation.md) in your project.

## Two nodes

Replace `main.blood` with this:

```blood
namespace editor

struct State { flow: clotho.Flow<str, ()> }

enum Msg {
    Flow(clotho.Msg)
    Rename { id: clotho_core.NodeId, to: str }
}

fn draw(s: State, mut v: ui.View<Msg>) {
    let area = clotho_core.Size { w: v.width(), h: v.height() }
    clotho.canvas(s.flow, mut v, "flow", area, { m => Msg.Flow(m) }) { mut v =>
        clotho.nodes(s.flow, mut v, area, { m => Msg.Flow(m) }) { mut v, n, move look => card(mut v, n, look) }
    }
}

/// A node is whatever you draw. `look.px` lets it grow with the zoom.
fn card(mut v: ui.View<Msg>, n: clotho_core.Node<str>, look: clotho.Look) {
    let t = ui.Theme.dark()
    let id = n.id
    let paper = v.style(ui.Style { bg: .Some(t.surface), radius: look.px(8.0), pad: ui.Insets.all(look.px(12.0)) })
    let text = v.style(ui.Style { font: ui.Font.sized(look.px(14.0), ui.FACE_REGULAR) })
    v.col("card", ui.Box { style: paper, w: .Fill, h: .Fill }) { mut v =>
        v.field("name", "Name", n.data, ui.FieldSpec { h: .Fixed(look.px(32.0)), style: text }) { move to => Msg.Rename { id, to: move to } }
    }
}

fn on(mut s: State, move m: Msg, move cmds: ui.Cmds<Msg>) -> ui.Cmds<Msg> {
    match move m {
        // Any source may connect to any target. Return `None` to refuse an edge.
        .Flow(m) => { let _ = s.flow.update(m, mut cmds, { m => Msg.Flow(m) }) { _from, _source, _to, _target => .Some(()) } }
        .Rename { id, to } => s.flow.editor.set_node_data(id, move to) catch { _gone => {} }
    }
    cmds
}

fn add(mut s: State, name: str, x: f32) fails { clotho_core.BadNode } {
    let _ = s.flow.editor.add_node(.{ x, y: 200.0 }, .{ w: 160.0, h: 56.0 }, [
        .{ id: 1, kind: .Target, side: .Left }
        .{ id: 2, kind: .Source, side: .Right }
    ], name.clone())?
}

fn State.new() -> State fails { clotho_core.BadNode } {
    let s = State { flow: clotho.Flow.new<str, ()>(ui.Theme.dark()) }
    add(mut s, "spin", 120.0)?
    add(mut s, "weave", 420.0)?
    s
}

pub fn main() -> u8 {
    let s = State.new() catch { _ => return 1u8 }
    provide { ui.WindowHost } { ui.run("Hello Clotho", 800.0, 480.0, move s, draw, on) }
}
```

```sh
blood run
```

Drag the nodes, draw a line from handle to handle, rename them, and take it all back with Cmd/Ctrl+Z.

As always with `ui`, `draw` shows the state and `on` changes it. The state holds a `Flow`, which has the graph, the view and the
selection. Everything that happens on the canvas arrives as `clotho.Msg`, and `s.flow.update` takes care of it.

## Your own data

A node carries what you want, here a text. For a plan, it should be a task with a name that can be done. Replace `State` and `Msg`:

```blood
struct Task { name: str, done: bool }

struct State { flow: clotho.Flow<Task, ()> }

enum Msg {
    Flow(clotho.Msg)
    Rename { id: clotho_core.NodeId, to: str }
    Toggle { id: clotho_core.NodeId }
}
```

The node shows both. Whatever `card` draws is the node, and `look.px` turns a length into one that grows with the zoom:

```blood
fn card(mut v: ui.View<Msg>, n: clotho_core.Node<Task>, look: clotho.Look) {
    let t = ui.Theme.dark()
    let id = n.id
    let ink = if n.data.done { t.muted } else { t.text }
    let paper = v.style(ui.Style { bg: .Some(t.surface), radius: look.px(8.0), pad: ui.Insets.all(look.px(12.0)) })
    let text = v.style(ui.Style { font: ui.Font.sized(look.px(14.0), ui.FACE_REGULAR) })
    let knob = v.style(ui.Style { bg: .Some(t.border), color: .Some(ink), radius: look.px(6.0), font: ui.Font.sized(look.px(12.0), ui.FACE_REGULAR), text_align: .Some(.Center), text_trim: .Cap, pad: ui.Insets.all(0.0) })
    v.row("card", ui.Box { style: paper, w: .Fill, h: .Fill, gap: look.px(8.0) }) { mut v =>
        v.field("name", "Name", n.data.name, ui.FieldSpec { h: .Fixed(look.px(32.0)), style: text }) { move to => Msg.Rename { id, to: move to } }
        v.button_box("done", if n.data.done { "Done" } else { "To do" }, .Fixed(look.px(52.0)), .Fixed(look.px(32.0)), knob, Msg.Toggle { id })
    }
}
```

## Your own rules

`on` gets the new message, and two more things:

- The last argument of `update` decides about every new line. Here, a task that is done does not accept one.
- `take_event` tells what the canvas leaves to you. Here, a double click on empty space adds a task.

```blood
fn on(mut s: State, move m: Msg, move cmds: ui.Cmds<Msg>) -> ui.Cmds<Msg> {
    match move m {
        .Flow(m) => {
            // What is done waits for nothing, so no new edge may end there.
            let _ = s.flow.update(m, mut cmds, { m => Msg.Flow(m) }) { _from, _source, to, _target => if to.data.done { .None } else { .Some(()) } }
            if s.flow.take_event() is .Some(.DoubleClick { on: .Empty, at }) {
                add(mut s, "new", s.flow.editor.viewport.to_world(at)) catch { _ => {} }
            }
        }
        .Rename { id, to } => change(mut s, id) { mut task => task.name = move to }
        .Toggle { id } => change(mut s, id) { mut task => task.done = !task.done }
    }
    s.flow.name_nodes({ n => n.data.name.clone() })
    cmds
}

/// Changes the data of a node, as one step to undo.
@inline
fn change(mut s: State, id: clotho_core.NodeId, edit: |mut Task| -> ()) {
    let .Some(n) = s.flow.editor.node(id) else { return }
    let task = Task { name: n.data.name.clone(), done: n.data.done }
    edit(mut task)
    s.flow.editor.set_node_data(id, move task) catch { _gone => {} }
}
```

All changes go through `s.flow.editor`. It keeps the graph valid and remembers each change for undo. `name_nodes` tells
screen readers what the nodes are called.

At last, the tasks to begin with:

```blood
fn add(mut s: State, name: str, at: clotho_core.Point) fails { clotho_core.BadNode } {
    let _ = s.flow.editor.add_node(at, .{ w: 220.0, h: 56.0 }, [
        .{ id: 1, kind: .Target, side: .Left }
        .{ id: 2, kind: .Source, side: .Right }
    ], Task { name: name.clone(), done: false })?
}

fn State.new() -> State fails { clotho_core.BadNode } {
    let s = State { flow: clotho.Flow.new<Task, ()>(ui.Theme.dark()) }
    add(mut s, "spin", .{ x: 80.0, y: 160.0 })?
    add(mut s, "weave", .{ x: 420.0, y: 160.0 })?
    s.flow.name_nodes({ n => n.data.name.clone() })
    s
}
```

Add a minimap and buttons below `clotho.nodes` in `draw`, and the editor is complete:

```blood
        clotho.minimap(s.flow, mut v, area, .BottomRight, { m => Msg.Flow(m) })
        clotho.controls(s.flow, mut v, area, .BottomLeft, { m => Msg.Flow(m) })
```

Your `main.blood` now looks like [`examples/guide`](../../examples/guide/main.blood).

## Where to go from here

- Put it [into a web page](browser.md)
- Let nodes be [resized, locked or hidden](nodes.md)
- Give [edges](edges.md) colors, arrowheads and labels
- [Save](saving.md) the graph and load it again
- Read [the larger example](../../examples/flow), which uses almost everything
