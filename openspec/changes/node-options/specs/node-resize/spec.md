# node-resize Specification

## ADDED Requirements

### Requirement: Resize with the pointer
The canvas SHALL let the user pull the corners and sides of a selected node if the application allows it for this node, keep the opposite corner or side in place, and record this as one step of the history.

#### Scenario: Corner at the bottom right
- **WHEN** the user pulls the bottom right corner of a node by 40 world units to the right and 20 down
- **THEN** the node is 40 wider and 20 higher, and its top left corner stays

#### Scenario: Left side
- **WHEN** the user pulls the left side by 30 to the left
- **THEN** the node is 30 wider, its right side stays, and undo takes back both in one step

#### Scenario: Not allowed
- **WHEN** a node is not selected, is locked, may not be resized, or the canvas is view only
- **THEN** it shows no corners to pull, and dragging there does what it does elsewhere on the node

#### Scenario: Handle on the side
- **WHEN** the user drags from a handle on the side of a selected node
- **THEN** a new edge begins and the size stays

### Requirement: Limits
The canvas SHALL keep the size within the limits of the node while the user resizes it, and its proportions if the application asks for it.

#### Scenario: Smaller than allowed
- **WHEN** the user pulls the left side beyond the right one
- **THEN** the node has its smallest width and its right side stays

#### Scenario: Keep the proportions
- **WHEN** a node of 100 by 50 keeps its proportions and the user pulls it to a width of 200
- **THEN** it is 200 by 100

### Requirement: Show the new size at once
The canvas SHALL show the node, its content, its handles and its edges in the new size while the user pulls, and change the graph only when the user lets go.

#### Scenario: Escape
- **WHEN** the user presses Escape while pulling
- **THEN** the node has its old place and size, and there is nothing new to undo

#### Scenario: Grid
- **WHEN** nodes snap to a grid of 20 and the user pulls the right side
- **THEN** the right side is always on the grid, and the left side stays where it is
