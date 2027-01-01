---
title: Automatic layout
description: Let Clotho find the places for a graph that your program made.
section: Build
order: 90
---

If your program creates the graph, it does not have to work out the positions. This arranges it along its edges, as one step for undo:

```blood
let _ = s.flow.editor.arrange(clotho_core.Layout { direction: .Right, gap: 40.0, layer_gap: 80.0 })
```

The nodes stand in layers, and the edges point from one to the next. Clotho orders each layer so that few edges cross.

| | |
| --- | --- |
| `direction` | `.Right` or `.Down` |
| `gap` | The least distance between nodes of the same layer |
| `layer_gap` | The distance between layers, and between parts that no edge connects |
| `margin` | The distance between the border of a group and what is in it |

Afterwards, `s.flow.editor.fit_all(area, 40.0)` shows all of it.

## Good to know

- Every group gets the size that its content needs.
- Locked nodes move too, because it is your program that calls this. Hidden ones stay.
- In a circle, one edge has to point backward.
- It looks at the edges, not at where the nodes were before. So after a small change, much can move.

500 nodes and 600 edges took [8 to 9 milliseconds](../canvas.md#minimap-buttons-and-layout) on a Mac mini with M4.
