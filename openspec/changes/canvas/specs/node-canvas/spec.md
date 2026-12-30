# Spec Delta

## ADDED Requirements

### Requirement: Handles as set by the application
The canvas SHALL draw every handle on the side and at the place of the node given in the graph, and let edges begin and end exactly there.

#### Scenario: Two sources on the right
- **WHEN** a node has two sources on its right side at one quarter and three quarters of the height
- **THEN** both are shown at these places and their edges begin there

#### Scenario: Handles at the top and bottom
- **WHEN** an edge leads from a handle at the bottom to a handle at the top
- **THEN** the curve leaves the first node downward and reaches the second from above

### Requirement: Show the selection
The canvas SHALL show selected nodes and edges clearly differently from those that are not selected.

#### Scenario: Node and edge selected
- **WHEN** a node and an edge are selected
- **THEN** both look visibly different from the others

### Requirement: Show whether a connection is possible
The canvas SHALL show while connecting whether letting go at the current spot creates an edge.

#### Scenario: Allowed and forbidden target
- **WHEN** the user drags a connection first over an allowed handle and then over a forbidden one
- **THEN** the preview looks different in the two cases

### Requirement: Order of the nodes
The canvas SHALL draw overlapping nodes in the order of the graph and give input to the topmost node under the pointer.

#### Scenario: Two nodes overlap
- **WHEN** B was added after A and the user clicks where they overlap
- **THEN** B is on top and gets selected
