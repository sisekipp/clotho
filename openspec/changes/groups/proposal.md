# Proposal

## Why

In a large graph, some nodes belong together. Today nothing shows that, and to move them the user has to select all of them again each time.

## What Changes

- **Groups:** a node can be a group and hold other nodes, also other groups. What is in it moves with it.
- **In and out:** the user drags nodes into a group and out of it again. The group under the pointer lights up first.
- **Stay inside:** the application can keep a node from leaving its group.
- **Make and dissolve:** two calls put nodes into a new group, or remove a group and keep its nodes.
- **Everything else knows groups:** hiding, deleting, copying, saving, the order, the minimap and the automatic layout treat a group and its content as one.

Without groups, everything stays as it is.

Not part of this change:

- groups that fold up. An application can hide the content and make the group smaller; one call returns all nodes inside
- groups that grow by themselves while a node is dragged to their border. One call fits a group to its content
- positions relative to the group, see [design](design.md#1-a-node-names-its-group-and-positions-stay-absolute)

## Capabilities

### New Capabilities

- `node-groups`: Nodes inside of nodes, on the canvas.

### Modified Capabilities

- `graph-model`: A node can be a group and can be in one.
- `auto-layout`: The layout arranges the content of each group and keeps it inside.
- `copy-paste`: Copying a group includes its content.
- `saved-graph`: Groups are saved.

## Impact

- **Core:** `Node.parent`, `Options.group`, `Options.confined`, `Editor.set_parent`, `add_group`, `ungroup`, `fit_group` and `inside`. `move_node`, `remove_node` and `bring_to_front` include the content of a group.
- **Canvas:** draws the box of a group below the edges. New are `Flow.regroup` and two colors.
- **File format:** nodes get the field `parent`, and `options` two more. The format number stays 1. An earlier version of Clotho shows groups as ordinary nodes, and moves them without their content.
- **Example:** `examples/flow` groups the selection and dissolves groups.
- **Dependencies:** no new ones.
