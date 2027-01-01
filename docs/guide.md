# From an empty folder to your own editor

At the end of this guide you have an editor for a plan of tasks, in a window and in the browser. It takes about 100 lines of
[Blood](https://github.com/anomalyco/blood). You need to have written a little Blood before; `blood guide` is a good start.

<img src="media/guide.png" alt="Three nodes named spin, weave and new, connected by lines. Each has a text field and a button. The button of spin says Done in gray, the others say To do." width="640">

## 1. Install

You need Blood 0.0.28. Each version of Clotho belongs to one version of Blood, see the [changelog](../CHANGELOG.md).

```sh
curl -fsSL https://raw.githubusercontent.com/anomalyco/blood/v0.0.28/tools/install/install.sh -o install.sh
sh install.sh --version 0.0.28
```

On macOS, a window needs nothing else but the Xcode Command Line Tools. What Linux needs is in
[`linux-packages.sh`](../tests/linux-packages.sh), for Windows there is a [guide by Blood](https://github.com/anomalyco/blood/blob/v0.0.28/docs/windows-bootstrap.md#install-it).

Now make a project and add three packages: Blood's `ui`, the canvas, and the graph behind it.

```sh
blood new editor
cd editor
blood toolchain use 0.0.28
blood pkg add ui --allow-ffi --allow-callback blood_ui_live_relayout_cb
blood pkg add github:sisekipp/clotho@v0.1.0 --path pkg/clotho
blood pkg add github:sisekipp/clotho@v0.1.0 --path pkg/clotho_core
```

`ui` has to be first, because it opens windows with native code, and you have to allow that.

## 2. A first editor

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

## 3. Your own data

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

## 4. Your own rules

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

Your `main.blood` now looks like [`examples/guide`](../examples/guide/main.blood).

## 5. In the browser

The same program runs in a web page. A script writes what the page needs:

```sh
curl -fsSLO https://raw.githubusercontent.com/sisekipp/clotho/v0.1.0/pkg/clotho/web/web.sh
bash web.sh new editor
```

It then tells you the remaining steps: add `ui.web`, put one line into `package.blood`, build, and serve the folder `web`. The build needs
`clang` and `wasm-ld`, on a Mac from `brew install llvm lld`.

`web/index.html` is yours to change. The editor fills the element with the id `surface`, which can have any size and place. Shortcuts of your
own with Cmd or Ctrl have to be named in the page, because the browser would keep them otherwise:

```js
await start({ shortcuts: ['Mod+d'] })
```

Text fields are real fields of the page, and Blood makes their text white. On a light background, change that in the page:

```css
#surface input { color: #18181b; caret-color: #18181b }
```

All other options are described in [`clotho.js`](../pkg/clotho/web/clotho.js).

## 6. Where to go from here

- [Edges](../README.md#edges) with colors, arrowheads and labels
- [Groups](../README.md#groups), and nodes that can be [resized, locked or hidden](../README.md#nodes)
- [Saving and loading](../README.md#saving-and-loading)
- [The larger example](../examples/flow), which uses almost everything
- [What was tested and what does not work](canvas.md)

For a new version of Clotho or Blood, read the [changelog](../CHANGELOG.md), change the version in `package.blood` and run `blood pkg update`.
For the browser, also fetch the new `web.sh` and run `bash web.sh files web`.
