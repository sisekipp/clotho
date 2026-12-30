<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg">
  <img src="docs/assets/banner-light.svg" alt="Clotho. Node editors for the Blood language. One thread, many nodes." width="860">
</picture>

[What it will be](#what-it-will-be) · [The plan](#the-plan) · [What it will not do](#what-it-will-not-do) · [The name](#the-name) · [Working on it](#working-on-it)

</div>

> [!WARNING]
> **There is nothing to install yet.** The core works, the canvas is still to come, and this page describes where it is going. Blood itself is
> [early pre-alpha](https://github.com/anomalyco/blood#readme) and changes with every release.

Clotho is going to be a library for node editors in [Blood](https://github.com/anomalyco/blood): boxes you can drag, connected by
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

It is an animation, not a screen recording: Clotho has no nodes with sliders yet. The [prototype](spikes/canvas) already
runs a graph of the same size, 500 nodes and 600 edges.

## What it will be

- **One editor, web and desktop.** The same Blood code should run in a native window and in the browser. Both are tested from the
  first prototype on.
- **Your nodes, not ours.** A node is whatever you can draw with `ui`: a label, a form, a chart.
- **A core without a screen.** The graph, the viewport, the selection and undo know nothing about drawing, so they can be tested
  without a window.
- **Made for Blood.** The concepts come from React Flow, the API does not. It should feel like the rest of your Blood program.

## The plan

| | What | State |
|---|---|---|
| [**Feasibility**](openspec/changes/canvas-feasibility/proposal.md) | 500 nodes to drag, zoom and connect, on the desktop and in the browser | [Prototype measured](docs/feasibility.md) |
| [**Core**](openspec/changes/archive/2026-12-29-core-without-ui/proposal.md) | Graph, viewport, selection, undo | [Done](pkg/clotho_core) |
| [**Canvas**](openspec/changes/canvas/proposal.md) | Custom nodes, handles, edges, pan and zoom | Proposed |
| **Extras** | Minimap, controls, automatic layout | Later |

Feasibility comes first because `ui` was not made for this: it has no freely placed elements and no viewport to pan and zoom. A
prototype has to show that 500 nodes stay smooth, before there is an API to regret.

## The core today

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

The [full example](examples/core/tour.blood) runs with Blood 0.0.26:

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

Ideas and questions are welcome in the [issues](https://github.com/sisekipp/clotho/issues).

Clotho is [MIT licensed](LICENSE).
