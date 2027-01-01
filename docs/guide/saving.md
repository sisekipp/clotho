---
title: Saving and loading
description: Turn a graph into JSON and back, and open files of older versions.
section: Build
order: 100
---

The graph becomes JSON and back in one line each:

```blood
let text = std.json.encode(s.flow.editor.save())
s.flow.load(clotho_core.read_document<Task, Wire>(text)?)?
```

`Task` and `Wire` stand for your data in nodes and edges and need `@derive(std.Json)`. For edges without data, use an empty struct instead of
`()`, which Blood cannot write as JSON.

Where the text goes is up to you. The larger example has [Save and Open](../../examples/flow/files.blood), with file dialogs on macOS and in the
browser.

## If something is wrong with a file

Clotho checks it completely first. If anything is wrong, the error names the place, and your graph stays as it was:

| | |
| --- | --- |
| `std.json.Bad` | This is not JSON, or your data does not look like this |
| `clotho_core.NewerFormat` | A newer version of Clotho wrote it |
| `clotho_core.BadDocument` | It does not make a graph, for example because an edge ends at a node that is not there |

`load` does not know [your rule](connecting.md#your-rule) for edges. `load_if` takes it and checks every edge.

## Files of older versions

A loaded document is plain data, so you can bring an old file up to date before you load it:

```blood
let doc = clotho_core.read_document<Task, Wire>(text)?
for i in 0..doc.nodes.len() { doc.nodes[i].size.w = 160.0 }
s.flow.load(move doc)?
```

## What is in a file

Nodes with their places, sizes, handles, options and data, edges with theirs, and the view. Loading keeps all ids, empties the selection and
cannot be undone.
