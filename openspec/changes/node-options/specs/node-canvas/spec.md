# node-canvas Specification

## MODIFIED Requirements

### Requirement: Order of the nodes
The canvas SHALL draw overlapping nodes by their place in the order and then in the order of the graph, and give input to the topmost node under the pointer.

#### Scenario: Two nodes overlap
- **WHEN** B was added after A and the user clicks where they overlap
- **THEN** B is on top and gets selected

#### Scenario: Brought to the front
- **WHEN** the application then brings A to the front and the user clicks at the same place
- **THEN** A is on top and gets selected

#### Scenario: Text field
- **WHEN** the user types in a text field of a node while the order changes
- **THEN** the text field keeps the focus and the text

## ADDED Requirements

### Requirement: Selected nodes on top
The canvas SHALL draw selected nodes above all others if the application asks for it, without changing the graph.

#### Scenario: Click the lower node
- **WHEN** this is switched on, B covers a part of A, and the user clicks the free part of A
- **THEN** A lies on top until it is no longer selected, and the graph has no new step to undo

### Requirement: Locked nodes
The canvas SHALL not let the user move, resize or delete a locked node, and let the user select it, connect it and use its content.

#### Scenario: Drag a locked node
- **WHEN** the user drags a locked node
- **THEN** the view moves and the node stays where it is in the world

#### Scenario: Mixed selection
- **WHEN** a locked and another node are selected and the user drags the other one, presses an arrow key or presses Delete
- **THEN** only the other one moves or disappears

### Requirement: Hidden nodes
The canvas SHALL not show hidden nodes and their edges, also not in the minimap, and not react to them.

#### Scenario: Click where it was
- **WHEN** the application hides a node and the user clicks at its place
- **THEN** the click hits what is behind it

#### Scenario: Edge to a hidden node
- **WHEN** one of the two nodes of an edge is hidden
- **THEN** the edge and its label are not shown, and both come back with the node

#### Scenario: Connect to a hidden node
- **WHEN** the user lets go of a new edge where a hidden node has a handle
- **THEN** no edge is created
