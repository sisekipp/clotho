---
title: Coming from React Flow
description: What is called what, and what is different.
section: Look things up
order: 200
---

Clotho takes its ideas from [React Flow](https://reactflow.dev), but not its API. If you know one, this is how you find your way in the other.

| React Flow | Clotho |
| --- | --- |
| `<ReactFlow>` | `clotho.canvas` or `clotho.canvas_with`, with a `clotho.Flow` in your state |
| `nodes`, `edges` | `flow.editor.nodes()`, `flow.editor.edges()` |
| `onNodesChange`, `onEdgesChange` | `Flow.update`, which returns what has changed |
| `nodeTypes` | The function that you hand to `clotho.nodes`. Your data tells which kind it is. |
| `<Handle>` | `clotho_core.Handle`, in the list of the node |
| `onConnect`, `isValidConnection` | The last argument of `Flow.update`, [your rule](connecting.md#your-rule) |
| `onReconnect` | The same rule. Your code uses `editor.reconnect`. |
| `onConnectEnd` on empty space | The [event](input.md#events-for-your-program) `.Dropped` |
| `edgeTypes`, `markerEnd`, `animated` | `clotho.EdgeLook`, and `clotho.edge_paint` for your own |
| `<EdgeLabelRenderer>` | `clotho.edge_label` |
| `parentId` | `editor.set_parent`, `editor.add_group` |
| `extent: 'parent'` | The option `confined` |
| `<NodeResizer>` | The option `resize` |
| `<NodeToolbar>` | `clotho.toolbar` |
| `<MiniMap>`, `<Controls>` | `clotho.minimap`, `clotho.controls` |
| `<Background>`, `snapToGrid` | `flow.grid` |
| `fitView` | `editor.fit_all` |
| `screenToFlowPosition` | `viewport.to_world` |
| `toObject` | `editor.save` |

## What is different

- **The graph belongs to an editor, not to you.** You do not put together lists of nodes. You call `add_node`, `connect` and `move_node`, and a graph
  that makes no sense cannot come about.
- **Undo is included.** So are copy and paste, and automatic layout.
- **Places are always places in the world.** A node in a group does not count from the corner of its parent.
- **Nodes have a size from the start.** They do not grow with their content.
- **There is no DOM.** Nodes are drawn by Blood's `ui`, not styled with CSS.

## What is missing

- Sizes that follow from the content
- Nodes that can be connected without a pointer
- Several editors on one web page
- Phones and terminals as platforms of their own. Fingers work in the browser.
