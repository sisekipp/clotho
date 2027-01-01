---
title: Groups
description: Nodes that hold other nodes, and how people move them in and out.
section: Build
order: 40
---

A group is a node that holds others, also other groups. They move, hide, get copied and get deleted with it:

```blood
let id = s.flow.editor.add_group(ids, 20.0, clotho_core.Group { title: 28.0 }, "My group")?   // around these nodes, 20 from them
s.flow.editor.set_parent(other, .Some(id))?                             // one more goes in, and `.None` takes it out
s.flow.editor.set_options(other, clotho_core.Options { confined: true })?    // the user cannot move it out
let _ = s.flow.editor.fit_group(id, 20.0)?                              // as large as its content again
s.flow.editor.ungroup(id)?                                              // removes the group, not what is in it
```

Any node becomes a group with the option `group`. `s.flow.editor.inside(id)` lists what is in it.

## Drawing

The canvas draws the box of a group, in `colors.group`. Your function for the content of nodes draws only the title, in a strip at the top
that is `title` high. Edges and other nodes lie above the box.

## In and out

People drag nodes in and out, and the group that would take them lights up. `s.flow.regroup = false` switches that off.

All positions stay places in the world, whatever group a node is in. So nothing has to be converted when it goes in or out.

## Good to know

- A group does not grow when a node is dragged to its border. `fit_group` adapts it, and [automatic layout](layout.md) does so too.
- Where two groups overlap, the title of the lower one shows through the upper one.
- Dragging a node that sticks out of its group takes it out if the pointer is outside.
