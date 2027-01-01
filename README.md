<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg">
  <img src="docs/assets/banner-light.svg" alt="Clotho. Node editors for the Blood language. One thread, many nodes." width="860">
</picture>

[Website](https://sisekipp.github.io/clotho/) · [Documentation](https://sisekipp.github.io/clotho/docs/) · [Your first editor](#your-first-editor) · [What it is](#what-it-is) · [The plan](#the-plan) · [What it will not do](#what-it-will-not-do) · [The name](#the-name) · [Working on it](#working-on-it)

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

Install it with Blood 0.0.30, in the folder of your program. The [documentation](docs/guide/index.md) goes on from
here, also to the browser.

```sh
blood pkg add ui --allow-ffi --allow-callback blood_ui_live_relayout_cb
blood pkg add github:sisekipp/clotho@v0.1.1 --path pkg/clotho --allow-ffi
blood pkg add github:sisekipp/clotho@v0.1.1 --path pkg/clotho_core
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

| | State | How it was checked, with Blood 0.0.30 |
|---|---|---|
| Chrome | Works | [17 tests](tests/browser/browser.test.mjs) with mouse, keyboard and fingers, on Linux, macOS and Windows |
| Firefox | Works | The same tests on all three, without fingers |
| Safari | Works, picture not seen yet | The same tests in Safari 27 on macOS 26, without fingers and files. The machine cannot show pages, so nobody has seen the picture yet. WebKit, which Safari is made of, passes with pictures |
| macOS | Works | All tests, and the example in a window |
| Linux | Works | All tests, and a [node dragged](tests/window.sh) in the example under X11. No screen reader, [`ui` has none there](https://github.com/anomalyco/blood/blob/v0.0.30/pkg/ui/README.md). Wayland was not tried |
| Windows | Works, experimental | The tests of the packages, and a [node dragged](tests/window.ps1) in the first example. The larger example does not build, because Blood refuses its own package for file dialogs |

The browser version draws with WebGPU, and where that is missing with Canvas 2D, which is slower. In Safari, Tab goes only through text
fields until [its settings](https://support.apple.com/guide/safari/ibrw1075/mac) say otherwise, and Option+Tab reaches everything.

### What it can do

Each of these has a page in the documentation, with code that the tests compile:

- [Nodes](docs/guide/nodes.md) with any content, to resize, lock, hide and bring to the front, and with a toolbar
- [Edges](docs/guide/edges.md) that look like what they mean, with arrowheads, labels, pulses or a drawing of your own
- [Handles and rules](docs/guide/connecting.md) that say what may be connected
- [Groups](docs/guide/groups.md) that take nodes in and let them go
- [The canvas](docs/guide/canvas.md) with a minimap, buttons, a grid and snapping
- [Input](docs/guide/input.md): clicks, menus, hovering and your own shortcuts
- [Keyboard and screen reader](docs/guide/keyboard.md)
- [Undo, copy and paste](docs/guide/undo-and-copy.md), [automatic layout](docs/guide/layout.md), and [saving](docs/guide/saving.md) as JSON

Do you know React Flow? [This table](docs/guide/coming-from-react-flow.md) says what its parts are called here.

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
| [**Saving**](openspec/changes/archive/2026-12-30-save-and-load/proposal.md) | Write a graph as JSON and load it again | [Done](docs/guide/saving.md) |
| [**Copying and grid**](openspec/changes/archive/2026-12-30-copy-and-grid/proposal.md) | Copy and paste nodes, a grid, and snapping to it | [Done](docs/canvas.md#copying-and-grid) |
| [**Edges**](openspec/changes/edge-looks/proposal.md) | Shapes, arrowheads, labels, a look of its own, own drawing, reconnecting | [Done](docs/canvas.md#edges) |
| [**Input**](openspec/changes/more-input/proposal.md) | Right click, double click and hovering, panning at the border while dragging, arrow keys, own shortcuts, touch | [Done](docs/canvas.md#input) |
| [**Nodes**](openspec/changes/node-options/proposal.md) | Resize with the mouse, toolbar, lock or hide single nodes, bring to front | [Done](docs/canvas.md#nodes) |
| **Size from the content** | Nodes that grow with what is in them. Blood's `ui` [has to report sizes first](openspec/changes/node-options/design.md#7-no-size-from-the-content-yet) | Later |
| [**Groups**](openspec/changes/groups/proposal.md) | Nodes inside of nodes that move together, dragged in and out | [Done](docs/canvas.md#groups) |
| [**Accessibility**](openspec/changes/accessibility/proposal.md) | Reach nodes and edges with the keyboard and a screen reader | [Done](docs/canvas.md#keyboard-and-screen-reader) |
| [**First version**](openspec/changes/first-version/proposal.md) | A package to install, automatic tests, a guide, Safari, Firefox, Linux and Windows | [Released](https://github.com/sisekipp/clotho/releases/tag/v0.1.0) |
| [**Website**](openspec/changes/website/proposal.md) | A page with a live editor, and the documentation | [In review](site) |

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

The [full example](examples/core/tour.blood) runs with Blood 0.0.30:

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
bash site/build.sh && npx serve site/dist                               # the website with the documentation
```

Ideas and questions are welcome in the [issues](https://github.com/sisekipp/clotho/issues).

Clotho is [MIT licensed](LICENSE).
