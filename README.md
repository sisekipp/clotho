<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg">
  <img src="docs/assets/banner-light.svg" alt="Clotho. Node editors for the Blood language. One thread, many nodes." width="860">
</picture>

[Guide](docs/guide.md) · [Your first editor](#your-first-editor) · [What it is](#what-it-is) · [The plan](#the-plan) · [What it will not do](#what-it-will-not-do) · [The name](#the-name) · [Working on it](#working-on-it)

</div>

> [!WARNING]
> **This is an early version.** The canvas works on the desktop and in the browser, but its API will still change. Blood itself is
> [early pre-alpha](https://github.com/anomalyco/blood#readme) and changes with every release.

Clotho is a library for node editors in [Blood](https://github.com/anomalyco/blood): boxes you can drag, connected by
lines you can draw. It takes the ideas of [React Flow](https://reactflow.dev), such as nodes, edges and handles, and builds them on
Blood's own [`ui`](https://github.com/anomalyco/blood/blob/dev/pkg/ui/README.md) library.

<div align="center">

<a href="docs/media/clotho.mp4">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/media/clotho-still.webp">
    <img src="docs/media/clotho.webp" alt="The camera dives through the knot in Clotho's logo. A pointer drags a slider, and the change runs along a red thread to a color and on to a wave. Then the view pulls back to 500 connected nodes, which come together to form the face of the logo." width="860">
  </picture>
</a>

[Watch with sound · 10 s](docs/media/clotho.mp4) · [How it was made](tools/film)

</div>

It is an animation, not a screen recording. This is what the [example](examples/flow) really looks like, here in the browser while a
connection is being drawn:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/canvas/dark.png">
  <img src="docs/canvas/light.png" alt="Five connected nodes next to a sidebar: two numbers flow into a sum, and the sum and a text flow into a node that shows the result. The edges have arrowheads and show the number that flows through them, the one from the text is a string of beads. The node with the sum is selected, and a new red edge follows the pointer to a target." width="860">
</picture>

## Your first editor

Two nodes to drag, connect and rename. This is all of [`examples/hello`](examples/hello):

```blood
namespace hello_example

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

Install it with Blood 0.0.28, in the folder of your program. The [guide](docs/guide.md) goes on from here, also to the browser.

```sh
blood pkg add ui --allow-ffi --allow-callback blood_ui_live_relayout_cb
blood pkg add github:sisekipp/clotho@v0.1.0 --path pkg/clotho
blood pkg add github:sisekipp/clotho@v0.1.0 --path pkg/clotho_core
```

Or clone this repository and run it, or the larger example:

```sh
blood run examples/hello
blood run examples/flow/desktop
examples/flow/web/build.sh && npx serve target/web   # in the browser; needs LLVM's wasm-ld
```

Drag nodes, or empty space to move the view. The wheel zooms. Drag from handle to handle to connect. Hold Shift and drag to select with
a rectangle, and Cmd or Ctrl while clicking to select more. Click an edge to select it, and drag its end to move it. Delete, undo (Cmd/Ctrl+Z), redo (Cmd/Ctrl+Shift+Z), select all
(Cmd/Ctrl+A), copy, cut and paste (Cmd/Ctrl+C, X, V) and Escape do what you expect. Arrow keys move the
selected nodes, with Shift further. The middle button always moves the view, and so does holding something at the border. In the browser,
two fingers zoom and pan.

### Where it works

| | State | How it was checked, with Blood 0.0.28 |
|---|---|---|
| Chrome | Works | [17 tests](tests/browser/browser.test.mjs) with mouse, keyboard and fingers, on Linux, macOS and Windows |
| Firefox | Works | The same tests on all three, without fingers |
| Safari | Works, picture not seen yet | The same tests in Safari 27 on macOS 26, without fingers and files. The machine cannot show pages, so nobody has seen the picture yet. WebKit, which Safari is made of, passes with pictures |
| macOS | Works | All tests, and the example in a window |
| Linux | Works | All tests, and a [node dragged](tests/window.sh) in the example under X11. No screen reader, [`ui` has none there](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/ui/README.md). Wayland was not tried |
| Windows | Works, experimental | The tests of the packages, and a [node dragged](tests/window.ps1) in the first example. The larger example does not build, because Blood refuses its own package for file dialogs |

The browser version draws with WebGPU, and where that is missing with Canvas 2D, which is slower. In Safari, Tab goes only through text
fields until [its settings](https://support.apple.com/guide/safari/ibrw1075/mac) say otherwise, and Option+Tab reaches everything.

### Edges

An edge can look like what it means. `canvas_with` asks your program for the look of every edge while drawing, so it follows your data
and your theme at once:

```blood
fn look_of(e: clotho_core.Edge<Wire>) -> clotho.EdgeLook {
    if e.data.broken { return clotho.EdgeLook { shape: .Step, end: .Arrow, line: .Dashed, ink: .Some(ui.Theme.dark().accent) } }
    clotho.EdgeLook { end: .Filled, flowing: e.data.busy }
}
```

```blood
clotho.canvas_with(s.flow, mut v, "flow", area, { m => Msg.Flow(m) }, { e => look_of(e) }) { mut v =>
    // Before the nodes, so that these lie on top.
    for e in s.flow.editor.edges() {
        clotho.edge_label(s.flow, mut v, area, e, look_of(e), .{ w: 60.0, h: 20.0 }, { m => Msg.Flow(m) }) { mut v, e, move look =>
            let text = v.style(ui.Style { font: ui.Font.sized(look.px(11.0), ui.FACE_REGULAR) })
            v.text_box("name", e.data.name, .Fill, .Fill, text)
        }
    }
    // … the nodes, as before
}
```

- **Shape:** `.Curve`, `.Straight`, `.Step` or `.Through { points }`, a path of your own through any points in world units.
  `s.flow.edge_ends(e)` tells where the edge begins and ends, also in the middle of a drag.
- **Arrowheads:** `.Arrow` or `.Filled` at `start` and `end`. They disappear when they get too small to make out.
- **Line:** `.Solid`, `.Dashed` or `.Hidden`, with `ink` and `width`. `flowing` lets pulses run toward the target. That keeps the display
  busy, and it does not stop for people who prefer reduced motion, because `ui` does not know about that setting here.
- **Label:** whatever you can draw, also with buttons. A press beside them selects the edge.

To draw the edge yourself, hide its line and paint along its path. Each painted edge needs a drawing surface of its own, so this is for
some edges, not for hundreds:

```blood
clotho.edge_paint(s.flow, mut v, area, e, look_of(e)) { mut c, path, _time =>
    for i in 0..10u32 { c.arc(path.at((i.to_f32() + 0.5) / 10.0), 3.0 * path.zoom, 0.0, 6.28, ui.canvas.StrokeStyle.plain(s.flow.colors.edge)) }
}
```

To move an end of an edge, click the edge and drag its end to another handle. Your rule from `Flow.update` is asked as for a new edge. In
your own code, it is `s.flow.editor.reconnect(id, from, to)?`, which keeps the edge with its id and data.

### Locking, hiding, order and size

Every node has options. They can be undone and are saved with the graph:

```blood
s.flow.editor.set_options(id, clotho_core.Options { locked: true })?    // the user cannot move, resize or delete it
s.flow.editor.set_options(id, clotho_core.Options { hidden: true })?    // it and its edges do not show
s.flow.editor.set_options(id, clotho_core.Options {                     // the user can pull at its corners and sides
    resize: .Some(clotho_core.Limits { min: .{ w: 120.0, h: 60.0 } })
})?
let _ = s.flow.editor.bring_to_front([id])?                             // or send_to_back
```

To change one option and keep the others, write `Options { locked: true, ..n.options }`. Locking binds the user only: your program can
still move the node. While the user resizes a node, `look.size` in its content is the size that shows. With `s.flow.lift_selected = true`, selected nodes
lie on top without a change to the graph.

A toolbar next to a node keeps its size at every zoom. Call it after `clotho.nodes`, for as long as it should show:

```blood
clotho.toolbar(s.flow, mut v, area, id, .Top) { mut v =>
    v.button("remove", "Remove", Msg.Remove { id })
}
```

### Groups

A group is a node that holds others, also other groups. They move, hide, get copied and get deleted with it:

```blood
let id = s.flow.editor.add_group(ids, 20.0, clotho_core.Group { title: 28.0 }, "My group")?   // around these nodes, 20 from them
s.flow.editor.set_parent(other, .Some(id))?                             // one more goes in, and `.None` takes it out
s.flow.editor.set_options(other, clotho_core.Options { confined: true })?    // the user cannot move it out
let _ = s.flow.editor.fit_group(id, 20.0)?                              // as large as its content again
s.flow.editor.ungroup(id)?                                              // removes the group, not what is in it
```

Any node becomes a group with the option `group`. The canvas draws its box, in `colors.group`. Your function for the content of nodes draws
only the title, in a strip at the top that is `title` high. Edges and other nodes lie above it.

The user drags nodes in and out, and the group that would take them lights up. `s.flow.regroup = false` switches that off. All positions stay
places in the world, whatever group a node is in, so nothing has to be converted. `s.flow.editor.inside(id)` lists the content.

### Clicks, hovering and keys

After each `update`, ask whether something happened that is up to your program. This is all it takes for a menu, or to offer nodes where a
new edge ends:

```blood
match s.flow.take_event() {
    // `on` is a node, an edge, a handle or empty space. The node or edge is selected by now.
    .Some(.RightClick { on, at }) => open_menu(mut s, on, at)
    .Some(.DoubleClick { on: .Empty, at }) => add_node(mut s, s.flow.editor.viewport.to_world(at))
    .Some(.Dropped { from, at }) => offer_nodes(mut s, from, at)
    _ => {}
}
```

The [larger example](examples/flow/app.blood) does all three. The rest are settings:

```blood
s.flow.hovering = true     // then s.flow.hovered() tells what is under the pointer
s.flow.wheel = .Pan        // Cmd or Ctrl with the wheel zooms
s.flow.edge_pan = false    // the view stays when someone holds a node at the border
s.flow.keys = clotho.Keys { delete: [ui.keys(.Char { ch: 'x' }, ui.Mods {})], select_all: [], ..clotho.Keys.standard() }
```

An empty list switches a command off, and keys that the canvas does not use reach your program. Hovering is off at first, because every
movement of the pointer then costs time in a large graph. In the browser, [`clotho.js`](pkg/clotho/web/clotho.js) decides which keys with
Cmd or Ctrl reach Blood at all, so name your own there: `start({ shortcuts: ['Mod+d'] })`.

### Keyboard and screen reader

Tab goes from node to node, through the controls inside, and to the edges of the node that has the focus. Enter or Space selects, with
Shift, Cmd or Ctrl it adds, and Escape clears the selection. Cmd or Ctrl with an arrow key goes to the next node in that direction, also
outside of the view. Everything else works as after a click. Tell screen readers what your nodes are called, again after each change:

```blood
s.flow.name_nodes({ n => n.data.clone() })                               // an edge is then "Edge from spin to weave"
if s.flow.take_announcement() is .Some(text) { s.said = move text }      // "Moved to 120, 40", after `update`
s.flow.words = clotho.Words { canvas: "Leinwand", node: "Knoten {id}", ..clotho.Words.english() }
s.flow.focusable = false                                                 // as if nodes were not there for the keyboard
```

Your program passes announcements on: in the browser to a live region of the page, as [`app.js`](examples/flow/web/app.js) does, and in a
window that you opened yourself with `Window.a11y_announce`. `ui.run` has no way for that yet. Blood has
[no screen reader support on Linux](https://github.com/anomalyco/blood/blob/dev/pkg/ui/README.md), and connecting two nodes needs a pointer.

### Minimap, buttons and automatic layout

In a large graph, add an overview and buttons for zooming, fitting and locking. They go into the body of the canvas, after the nodes:

```blood
clotho.minimap(s.flow, mut v, area, .BottomRight, { m => Msg.Flow(m) })
clotho.controls(s.flow, mut v, area, .BottomLeft, { m => Msg.Flow(m) })
```

And if your program creates the graph, it does not have to work out the positions. This arranges it along its edges, as one step for undo.
Every group gets the size that its content needs:

```blood
let _ = s.flow.editor.arrange(clotho_core.Layout { direction: .Right, gap: 40.0, layer_gap: 80.0 })
```

### Grid and snapping

One line shows a grid of dots, 20 units apart, and makes nodes snap to it while someone drags them:

```blood
s.flow.grid = .Some(clotho.Grid {})
```

`gap` sets the distance, `look` can also be `.Lines` or `.Hidden`, and `snap: false` leaves the grid as decoration. For nodes that your
program adds, `s.flow.snapped(point)` gives the nearest point of the grid.

### Copying and pasting

The shortcuts work without any code. The copy stays inside the canvas, so it does not reach another window. In your own code, a copy is a
document like a saved graph, which you can keep as a template or change first. `paste` moves it, adds it as one step for undo, and
returns the new nodes in the order of the document:

```blood
let part = s.flow.editor.copy_selected()
let ids = s.flow.editor.paste(move part, .{ x: 20.0, y: 20.0 })?
```

If the data in your nodes names other nodes, use these ids to correct it.

### Saving and loading

The graph becomes JSON and back in one line each. Clotho checks the text completely first: if anything is wrong, the error names the
place and your graph stays as it was. Where the text goes is up to you.

```blood
let text = std.json.encode(s.flow.editor.save())
s.flow.load(clotho_core.read_document<Task, Wire>(text)?)?
```

`Task` and `Wire` stand for your data in nodes and edges and need `@derive(std.Json)`. For edges without data, use an empty struct instead
of `()`, which Blood cannot write as JSON. A loaded document is plain data, so you can bring an old file up to date before you load it:

```blood
let doc = clotho_core.read_document<Task, Wire>(text)?
for i in 0..doc.nodes.len() { doc.nodes[i].size.w = 160.0 }
s.flow.load(move doc)?
```

Loading keeps all ids, empties the selection and cannot be undone. The larger example has [Save and Open](examples/flow/files.blood), with
file dialogs on macOS and in the browser.

## What it is

- **One editor, web and desktop.** The same Blood code runs in a native window and in the browser. A test plays the same input into
  both and expects the same result.
- **Your nodes, not ours.** A node is whatever you can draw with `ui`: a label, a form, a chart.
- **A core without a screen.** The graph, the viewport, the selection and undo know nothing about drawing, so they can be tested
  without a window.
- **Made for Blood.** The concepts come from React Flow, the API does not. It should feel like the rest of your Blood program.

## The plan

| | What | State |
|---|---|---|
| [**Feasibility**](openspec/changes/archive/2026-12-30-canvas-feasibility/proposal.md) | 500 nodes to drag, zoom and connect, on the desktop and in the browser | [Prototype measured](docs/feasibility.md) |
| [**Core**](openspec/changes/archive/2026-12-29-core-without-ui/proposal.md) | Graph, viewport, selection, undo | [Done](pkg/clotho_core) |
| [**Canvas**](openspec/changes/archive/2026-12-30-canvas/proposal.md) | Custom nodes, handles, edges, pan and zoom | [Done](docs/canvas.md) |
| [**Extras**](openspec/changes/archive/2026-12-30-canvas-extras/proposal.md) | Minimap, controls, automatic layout | [Done](docs/canvas.md#minimap-buttons-and-layout) |
| [**Saving**](openspec/changes/archive/2026-12-30-save-and-load/proposal.md) | Write a graph as JSON and load it again | [Done](#saving-and-loading) |
| [**Copying and grid**](openspec/changes/archive/2026-12-30-copy-and-grid/proposal.md) | Copy and paste nodes, a grid, and snapping to it | [Done](docs/canvas.md#copying-and-grid) |
| [**Edges**](openspec/changes/edge-looks/proposal.md) | Shapes, arrowheads, labels, a look of its own, own drawing, reconnecting | [Done](docs/canvas.md#edges) |
| [**Input**](openspec/changes/more-input/proposal.md) | Right click, double click and hovering, panning at the border while dragging, arrow keys, own shortcuts, touch | [Done](docs/canvas.md#input) |
| [**Nodes**](openspec/changes/node-options/proposal.md) | Resize with the mouse, toolbar, lock or hide single nodes, bring to front | [Done](docs/canvas.md#nodes) |
| **Size from the content** | Nodes that grow with what is in them. Blood's `ui` [has to report sizes first](openspec/changes/node-options/design.md#7-no-size-from-the-content-yet) | Later |
| [**Groups**](openspec/changes/groups/proposal.md) | Nodes inside of nodes that move together, dragged in and out | [Done](docs/canvas.md#groups) |
| [**Accessibility**](openspec/changes/accessibility/proposal.md) | Reach nodes and edges with the keyboard and a screen reader | [Done](docs/canvas.md#keyboard-and-screen-reader) |
| [**First version**](openspec/changes/first-version/proposal.md) | A package to install, automatic tests, a guide, Safari, Firefox, Linux and Windows | Planned |

Feasibility comes first because `ui` was not made for this: it has no freely placed elements and no viewport to pan and zoom. A
prototype has to show that 500 nodes stay smooth, before there is an API to regret.

## The core on its own

[`clotho_core`](pkg/clotho_core) holds the graph without drawing it. Your data goes into the nodes, and the editor keeps the edges
valid and remembers how to undo:

```blood
let e = clotho_core.Editor.new<Task, ()>()
let load = add(mut e, "load", 0.0)?
let clean = add(mut e, "clean", 200.0)?
let _ = e.connect(.{ node: load, handle: OUT }, .{ node: clean, handle: IN }, ())?
e.remove_node(clean)?
let _ = e.undo()
```

The [full example](examples/core/tour.blood) runs with Blood 0.0.28:

```console
$ blood run examples/core/cli
built:   load(0, 0) clean(200, 0) plot(400, 0), edges: 2
refused: Rejected.WrongDirection
dragged: load(0, 0) clean(200, 0) plot(500, 100), edges: 2
removed: load(0, 0) plot(500, 100), edges: 0
undone:  load(0, 0) clean(200, 0) plot(400, 0), edges: 2
```

## What it will not do

- **Run React Flow programs.** Clotho shares its ideas, not its API.
- **Cover phones and terminals at first.** Blood can draw on both, but web and desktop have to work before that.

If you need a flow editor today, look at [Hemangion](https://github.com/AnarkiDev/hemangion.dev). Its graph engine is written in
Blood, and its interface in JavaScript.

## The name

In Greek mythology [Clotho](https://en.wikipedia.org/wiki/Clotho) is one of the three Fates, the one who spins the thread of life. Here she spins the threads between nodes. That her name starts with a *clot* is a happy accident.

## Working on it

Every change starts as a plan, with [OpenSpec](https://github.com/Fission-AI/OpenSpec).

```sh
npm install -g @fission-ai/openspec
openspec list                                   # the changes in progress
openspec show canvas-feasibility                # one of them
```

Every pull request runs the [tests](.github/workflows/tests.yml). On your own machine:

```sh
blood test
bash examples/flow/web/build.sh && node examples/flow/web/replay.mjs    # the browser version, same end state as the native one
cd tests/browser && npm ci && npx playwright install && npm test        # uses it with mouse and keyboard, BROWSER=firefox elsewhere
bash tests/window.sh                                                    # a window, only on Linux
```

Ideas and questions are welcome in the [issues](https://github.com/sisekipp/clotho/issues).

Clotho is [MIT licensed](LICENSE).
