---
title: The canvas
description: View, colors, grid, minimap and buttons.
section: Build
order: 50
---

## The view

`flow.editor.viewport` says which part of the world shows, and how large. It is a plain value: every change returns a new one.

```blood
fn change_view(mut s: State, area: clotho_core.Size) {
    s.flow.editor.fit_all(area, 40.0)                                                         // everything, 40 points from the border
    s.flow.editor.viewport = s.flow.editor.viewport.panned(100.0, 0.0)
    s.flow.editor.viewport = s.flow.editor.viewport.zoomed(.{ x: 0.0, y: 0.0 }, 1.2)          // around this point of the view
    s.flow.editor.viewport = s.flow.editor.viewport.with_zoom_limits(0.5, 2.0)                // 0.1 to 4 at first
}
```

There are two kinds of places. Nodes have theirs in the **world**, the pointer in the **view**. `viewport.to_world(point)` and
`viewport.to_view(point)` turn one into the other.

## Minimap and buttons

In a large graph, add an overview and buttons for zooming, fitting and locking. They go into the body of the canvas, after the nodes:

```blood
clotho.minimap(s.flow, mut v, area, .BottomRight, { m => Msg.Flow(m) })
clotho.controls(s.flow, mut v, area, .BottomLeft, { m => Msg.Flow(m) })
```

## Grid and snapping

One line shows a grid of dots, 20 units apart, and makes nodes snap to it while someone drags them:

```blood
s.flow.grid = .Some(clotho.Grid {})
```

`gap` sets the distance, `look` can also be `.Lines` or `.Hidden`, and `snap: false` leaves the grid as decoration. For nodes that your
program adds, `s.flow.snapped(point)` gives the nearest point of the grid.

## Colors

`Flow.new` takes its colors from a theme of `ui`. Change single ones, or all of them when the theme changes:

```blood
fn paint(mut s: State, dark: bool) {
    let t = if dark { ui.Theme.dark() } else { ui.Theme.light() }
    s.flow.colors = clotho.Colors { selected: ui.Color.srgb(220u8, 31u8, 58u8, 1.0), ..clotho.Colors.of(t) }
}
```

These are the colors of what Clotho draws itself: `background`, `grid`, `edge`, `handle`, `group`, `group_border`, `selected`, and for minimap
and buttons `panel`, `panel_border` and `sign`. With a transparent `background`, whatever is behind the canvas shows through.
