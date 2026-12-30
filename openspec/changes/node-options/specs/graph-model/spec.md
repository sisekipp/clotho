# graph-model Specification

## ADDED Requirements

### Requirement: Options of a node
The core SHALL let the application lock and hide every node, set its place in the order and allow the user to resize it, and record each change as one step of the history.

#### Scenario: New node
- **WHEN** the application adds a node without saying anything about options
- **THEN** it is not locked, not hidden, has the place 0 and cannot be resized by the user

#### Scenario: Undo
- **WHEN** the application locks and hides a node in one call, and undo is triggered once
- **THEN** the node is neither locked nor hidden

#### Scenario: The program moves a locked node
- **WHEN** the application moves, resizes or removes a locked node
- **THEN** the core does it

#### Scenario: Invalid limits
- **WHEN** the application sets limits that are negative or not finite, or a largest size below the smallest
- **THEN** the core refuses them with the reason and changes nothing

### Requirement: Change the order
The core SHALL bring nodes to the front or send them to the back as one step of the history, and keep the order among them.

#### Scenario: Two of four
- **WHEN** A, B, C and D were added in this order and the application brings A and B to the front
- **THEN** the order from bottom to top is C, D, A, B

#### Scenario: On top already
- **WHEN** the application brings the topmost node to the front
- **THEN** nothing changes and there is no new step in the history

### Requirement: Hidden nodes stay in the graph
The core SHALL keep hidden nodes and their edges in the graph, and leave them out of the selection, the bounds, fitting the view and the layout.

#### Scenario: Hide a selected node
- **WHEN** the application hides a selected node
- **THEN** the node and its edges are no longer selected and still in the graph

#### Scenario: Select everything
- **WHEN** one of three nodes is hidden and everything is selected and deleted
- **THEN** the hidden node is still there

#### Scenario: Fit the view
- **WHEN** a hidden node lies far away and the application fits all nodes into the view
- **THEN** the view shows the others as if it did not exist
