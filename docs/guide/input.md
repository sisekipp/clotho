---
title: Input and events
description: What mouse, fingers and keys do, what they tell your program, and how to change them.
section: Build
order: 60
---

## What people can do

| | |
| --- | --- |
| Drag a node | Moves it, with everything that is selected |
| Drag from handle to handle | Connects them |
| Drag empty space, or anything with the middle button | Moves the view |
| Shift and drag | Selects with a rectangle |
| Cmd or Ctrl and click | Adds to the selection, or takes away |
| Wheel, or two fingers | Zooms |
| Click an edge, then drag its end | Connects it elsewhere |
| Delete or Backspace | Removes what is selected |
| Cmd/Ctrl+Z, with Shift | Undo, redo |
| Cmd/Ctrl+A, C, X, V | Select all, copy, cut, paste |
| Arrow keys, with Shift | Move the selected nodes, and further |
| Escape | Ends a drag as if it had never begun |

Without a mouse, there is [a little more](keyboard.md).

## Events for your program

Some things are up to you. After each `update`, ask whether one of them happened. This is all it takes for a menu, or to offer nodes where a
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

The [larger example](../../examples/flow/app.blood) does all three.

`update` also returns what has changed: `.Nothing`, `.View`, `.Selection` or `.Graph`. Store the graph or calculate again only after `.Graph`. A
drag counts once, at its end.

## Settings

```blood
s.flow.hovering = true     // then s.flow.hovered() tells what is under the pointer
s.flow.wheel = .Pan        // Cmd or Ctrl with the wheel zooms
s.flow.edge_pan = false    // the view stays when someone holds a node at the border
s.flow.keys = clotho.Keys { delete: [ui.keys(.Char { ch: 'x' }, ui.Mods {})], select_all: [], ..clotho.Keys.standard() }
```

An empty list switches a command off, and keys that the canvas does not use reach your program.

Hovering is off at first, because every movement of the pointer then costs time in a large graph.

In the browser, the page decides which keys with Cmd or Ctrl reach Blood at all. Name your own there:
`start({ shortcuts: ['Mod+d'] })`. See [In the browser](browser.md).
