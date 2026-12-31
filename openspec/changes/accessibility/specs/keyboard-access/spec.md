# keyboard-access Specification

## ADDED Requirements

### Requirement: Reach nodes
The canvas SHALL let Tab and Shift+Tab reach every visible node, followed by the controls in it, unless the application switches this off.

#### Scenario: Through a node
- **WHEN** node A holds a text field, B is the next node, and the user presses Tab three times from before A
- **THEN** the focus was on A, then on the text field, and is on B, and the selection is unchanged

#### Scenario: Switched off
- **WHEN** the application sets `focusable` to false
- **THEN** Tab reaches only the canvas and the controls in nodes, as before

#### Scenario: Pointer
- **WHEN** the user clicks, drags or connects nodes with the pointer
- **THEN** everything happens as without stops, also at buttons, edges and nodes that lie below another node

### Requirement: Reach edges
The canvas SHALL let Tab reach the visible edges of the node that has the focus, after its content.

#### Scenario: Edges of one node
- **WHEN** the focus is on a node with two edges and no controls, in a graph with ten edges, and the user presses Tab three times
- **THEN** the focus was on both edges and is on the next node

#### Scenario: Edge with a label
- **WHEN** an edge has a label, and the user reaches the label with Tab and presses Enter
- **THEN** the edge is selected, and no button in the label was pressed

### Requirement: Select with the keyboard
The canvas SHALL select the focused node or edge with Enter or Space, add or remove it with Cmd, Ctrl or Shift, and clear the selection with Escape.

#### Scenario: Select and move
- **WHEN** the focus is on a node, and the user presses Enter and then the right arrow
- **THEN** only this node is selected, and it has moved

#### Scenario: Add
- **WHEN** node A is selected and the user presses Shift+Enter on node B
- **THEN** both are selected, and doing it again leaves only A

#### Scenario: Delete and bring back
- **WHEN** the user selects an edge with Space, presses Delete and then Cmd/Ctrl+Z
- **THEN** the edge is back

#### Scenario: Escape
- **WHEN** the focus is on a node, nodes are selected and nothing is in progress, and the user presses Escape
- **THEN** nothing is selected and the focus stays

#### Scenario: View only
- **WHEN** view-only mode is on
- **THEN** reaching and selecting work and the graph stays unchanged

### Requirement: Go to the next node
The canvas SHALL move the focus with Cmd/Ctrl and an arrow key to the nearest shown node in that direction, also outside of the view.

#### Scenario: Outside of the view
- **WHEN** the focus is on a node and the next one to the right is outside of the view, and the user presses Cmd/Ctrl and the right arrow
- **THEN** the other node has the focus and is visible

#### Scenario: No node there
- **WHEN** no node lies in that direction
- **THEN** focus and view stay

#### Scenario: Text field
- **WHEN** the user presses these keys in a text field inside a node
- **THEN** only the cursor in the text moves

### Requirement: Keep the focus in view
The canvas SHALL move the view just as far as needed when a node that is partly outside gets the focus from the keyboard.

#### Scenario: Partly outside
- **WHEN** Tab reaches a node of which half is visible
- **THEN** all of it is visible, and the zoom is unchanged

#### Scenario: Click
- **WHEN** the user clicks a node of which half is visible
- **THEN** the view stays
