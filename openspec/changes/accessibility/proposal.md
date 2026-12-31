# Proposal

## Why

Nodes and edges can only be reached with a pointer today. Tab goes to the canvas as a whole and to the fields inside of nodes, and a screen reader finds a large button without a name.

## What Changes

- **Reach everything:** Tab goes from node to node, through the controls inside, and to the edges of the node that has the focus. Enter or Space selects.
- **Move around:** Cmd/Ctrl with an arrow key goes to the next node in that direction, also outside of the view. The view follows.
- **Names:** nodes, edges, the canvas, the minimap and the buttons have names for a screen reader. The application says what a node is called.
- **Announcements:** the canvas puts into words what a user cannot see, such as where a node was moved. The application passes it on.

Not part of this change:

- connecting nodes with the keyboard alone, see [design](design.md#7-no-connecting-with-the-keyboard-yet)
- the content of a node. The application draws it and names its controls
- a screen reader on the Linux desktop, which [`ui` does not support](https://github.com/anomalyco/blood/blob/dev/pkg/ui/README.md)

## Capabilities

### New Capabilities

- `keyboard-access`: Reach, select and move nodes and edges without a pointer.
- `screen-reader`: Names and announcements.

### Modified Capabilities

- `canvas-controls`: The canvas and the minimap get names too, and all of them can be translated.

## Impact

- **Canvas:** new are `Flow.name_nodes`, `Flow.focusable`, `Flow.words`, `Flow.take_announcement` and four entries in `Keys`. Without `name_nodes`, nodes are called by their number.
- **Behavior:** in a program that changes nothing, Tab stops at every visible node. `s.flow.focusable = false` switches this off.
- **Core:** unchanged.
- **Example:** `examples/flow` names its nodes and speaks announcements in the browser.
- **Dependencies:** no new ones.
