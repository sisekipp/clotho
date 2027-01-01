---
title: Edges
description: Give edges a shape, arrowheads, a color and a label, or draw them yourself.
section: Build
order: 20
---

An edge can look like what it means. `canvas_with` asks your program for the look of every edge while drawing, so it follows your data and
your theme at once:

```blood
fn look_of(e: clotho_core.Edge<Wire>) -> clotho.EdgeLook {
    if e.data.broken { return clotho.EdgeLook { shape: .Step, end: .Arrow, line: .Dashed, ink: .Some(ui.Theme.dark().accent) } }
    clotho.EdgeLook { end: .Filled, flowing: e.data.busy }
}
```

Use `canvas_with` in place of `canvas` and hand it this function:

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

## What an edge can look like

| | |
| --- | --- |
| `shape` | `.Curve`, `.Straight`, `.Step`, or `.Through { points }` for a path of your own in world units |
| `start`, `end` | `.None`, `.Arrow` or `.Filled`. Arrowheads disappear when they get too small to make out. |
| `line` | `.Solid`, `.Dashed` or `.Hidden` |
| `ink` | The color, or `None` for that of the [canvas](canvas.md#colors). A selected edge has the color of the selection. |
| `width` | In world units, 2 at first |
| `flowing` | Lets pulses run toward the target |

For a path of your own, `s.flow.edge_ends(e)` tells where the edge begins and ends, also in the middle of a drag. A step does not go around
nodes: it only turns so that it leaves and arrives straight.

> [!NOTE]
> Pulses keep the display busy. They also move for people who prefer reduced motion, because `ui` does not know about that setting here.
> Your program can switch them off.

## Labels

`clotho.edge_label`, as above, puts anything on the middle of an edge, also buttons. A press beside them selects the edge. Draw labels before
the nodes, so that the nodes lie on top.

## Drawing an edge yourself

Hide its line and paint along its path:

```blood
clotho.edge_paint(s.flow, mut v, area, e, look_of(e)) { mut c, path, _time =>
    for i in 0..10u32 { c.arc(path.at((i.to_f32() + 0.5) / 10.0), 3.0 * path.zoom, 0.0, 6.28, ui.canvas.StrokeStyle.plain(s.flow.colors.edge)) }
}
```

Each painted edge needs a drawing surface of its own, so this is for some edges, not for hundreds.

## Moving an end

People click an edge and drag its end to another handle. [Your rule](connecting.md#your-rule) is asked as for a new edge. In your own code,
this is `s.flow.editor.reconnect(id, from, to)?`. The edge keeps its id and its data.
