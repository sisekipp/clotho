---
title: Keyboard and screen reader
description: Reach everything without a mouse, and tell screen readers what your nodes are called.
section: Build
order: 70
---

Nodes and edges can be reached without a pointer, without any code:

| | |
| --- | --- |
| Tab | From node to node, through the controls inside, and to the edges of the node that has the focus |
| Enter or Space | Selects. With Shift, Cmd or Ctrl it adds. |
| Cmd or Ctrl and an arrow key | To the next node in that direction, also outside of the view |
| Arrow keys | Move the selected nodes |
| Delete | Removes them |
| Escape | Clears the selection |

Connecting two nodes still needs a pointer. If your program should work completely without one, offer another way, such as a list of targets in
a menu.

## Names

Tell screen readers what your nodes are called, again after each change. Otherwise they have only numbers:

```blood
s.flow.name_nodes({ n => n.data.clone() })                               // an edge is then "Edge from spin to weave"
if s.flow.take_announcement() is .Some(text) { s.said = move text }      // "Moved to 120, 40", after `update`
s.flow.words = clotho.Words { canvas: "Leinwand", node: "Knoten {id}", ..clotho.Words.english() }
s.flow.focusable = false                                                 // as if nodes were not there for the keyboard
```

`words` holds all texts of the canvas, so this is also the place to translate them.

## Announcements

Your program passes announcements on: in the browser to a live region of the page, as [`app.js`](../../examples/flow/web/app.js) does, and in a
window that you opened yourself with `Window.a11y_announce`. `ui.run` has no way for that yet.

## What is missing

- No screen reader has been tried yet, neither VoiceOver nor any other. The names were read from what `ui` hands to them.
- Blood has [no screen reader support on Linux](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/ui/README.md).
- In Safari, Tab goes only through text fields until [its settings](https://support.apple.com/guide/safari/ibrw1075/mac) say otherwise. Option+Tab
  reaches everything.
