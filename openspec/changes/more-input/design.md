# Design

## Context

Motivation and scope are in [proposal.md](proposal.md). React Flow has callbacks for [clicks, hovering and dropped edges](https://reactflow.dev/api-reference/react-flow#event-handlers), [`autoPanOnNodeDrag` and `autoPanOnConnect`](https://reactflow.dev/api-reference/react-flow#viewport-props), and [properties for each shortcut](https://reactflow.dev/api-reference/react-flow#keyboard-props).

[`ui`](https://github.com/anomalyco/blood/blob/5e39bf1df33b6f948a10ad29dc8060682bf0233d/pkg/ui/view.blood) reports the pressed button, counts clicks, and tells whether a key repeats because it is held. Its [browser host](https://github.com/anomalyco/blood/blob/5e39bf1df33b6f948a10ad29dc8060682bf0233d/pkg/ui/web/js/host.js) drops everything but the left button and the first finger.

## Goals / Non-Goals

**Goals:**

- An application needs only a few lines for a menu on right click.
- What an application does not use costs nothing.
- The desktop and the browser behave the same.

**Non-Goals:**

- Offer a callback for everything that React Flow has one for. A selection or a changed graph can be read from the state.

## Decisions

### 1. The application asks for the event after `update`

```blood
.Flow(m) => {
    let change = s.flow.update(m, mut cmds, …) { … }
    match s.flow.take_event() {
        .Some(.RightClick { on, at }) => { s.menu = .Some(Menu { on, at }) }
        .Some(.DoubleClick { on: .Empty, at }) => add_node(mut s, s.flow.editor.viewport.to_world(at))
        .Some(.Dropped { from, at }) => { s.offer = .Some(Offer { from, at }) }
        _ => {}
    }
}
```

`on` is `.Node { id }`, `.Edge { id }`, `.Handle { port }` or `.Empty`, and `at` is in view points, because a menu has to be placed there. Every `update` replaces the event, so an application that never asks collects nothing.

Alternatives:

- *Callbacks as parameters of `canvas`.* Drawing cannot change the state in Blood, so each would have to become a message of the application first. That makes five more parameters for everybody.
- *Returning the event from `update`.* Then every application has to deal with it, also those that only want to know whether to save.

A right click selects what it hits, unless that is already part of the selection. A menu can then act on the selection. A double click also counts as two clicks, so the first one has selected the node.

### 2. Hovering only on request

`s.flow.hovering = true` makes `s.flow.hovered()` tell what is under the pointer. It is off by default, because `ui` has to go through the drawing code of the canvas for every movement of the pointer. That is why the canvas asks for movements only during a gesture today. The application gets a message only when something else is under the pointer than before.

### 3. A timer pans at the border

`ui` sends no input while the pointer rests at the border. So the canvas starts a timer when a drag comes within 40 view points of the border, as it does today for sharpening the text after zooming. Every 16 ms it moves the view by up to 15 points, faster the closer the pointer is to the border or beyond it. The dragged node stays under the pointer. Leaving the border, letting go or Escape stops the timer. Every tick moves the view by a fixed distance and does not measure the time, so the replay gives the same result everywhere, as long as no other input comes at the very moment of a tick. On a slow computer the view then moves more slowly.

It applies to nodes, new edges, moved ends of edges and the selection rectangle. `s.flow.edge_pan = false` switches it off.

### 4. Arrow keys

An arrow key moves the selected nodes by 5 world units, or by one step of the grid if they snap to it. With Shift it is four times as far. These are React Flow's values for [keyboard movement](https://reactflow.dev/learn/advanced-use/accessibility). While a key is held, all of its repetitions are one step for undo. Without a selected node, the key goes to the application.

### 5. Shortcuts are data

```blood
s.flow.keys = clotho.Keys { delete: [ui.keys(.Char { ch: 'x' }, ui.Mods {})], select_all: [], ..clotho.Keys.standard() }
```

Each command has a list of key combinations; an empty list switches it off. A function would be more flexible, but the state of a program cannot hold one in the browser build. The canvas passes on every other key, so the application can handle it with `ui`'s own shortcuts.

### 6. The wheel

`s.flow.wheel` is `.Zoom` as before, or `.Pan`. With `.Pan`, the wheel and two fingers on a trackpad move the view, and zooming takes Cmd or Ctrl. Pinching always zooms.

### 7. The browser gets its missing input in front of the host

[`app.js`](../../../examples/flow/web/app.js) already adds what Blood's host leaves out, without changing it. It will also turn the browser's `contextmenu` event into a press of the right button. This covers the right button, Ctrl+click on a Mac and the menu key at once. Two fingers become a movement and a zoom around the point between them, and end a drag that the first finger began. A finger that rests for half a second counts as a right click.

On the desktop, touch depends on what `ui` reports for each system.

## What was tested

In a throwaway copy with Blood 0.0.26, without a window: the right button, the second click of a double click, the arrow keys and the mark for a repeated key all reach the canvas.

Not tested: everything in the browser, touch, and panning with a timer.

## Risks / Trade-offs

- [With hovering, every movement of the pointer costs a pass over the canvas, about as much as a frame] → Off by default. Measured with 500 nodes before it is documented.
- [Panning at the border draws the whole graph for every tick] → It costs the same as panning with the mouse, which is measured. The timer is not in step with the display, so it can look less smooth there. If that shows, a tick can move further.
- [Arrow keys no longer reach an application that used them itself] → Only while a node is selected, and the list of keys can be emptied.
- [A long press and a slow drag can be mixed up] → Moving by more than 3 points before the half second is over makes it a drag, as with the mouse.
- [There is no touch screen among the test devices] → Tested with the touch emulation of Chromium. The documentation says so.
