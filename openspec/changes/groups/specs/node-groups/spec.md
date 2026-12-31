# node-groups Specification

## ADDED Requirements

### Requirement: Show groups
The canvas SHALL show the box of a group below all edges and nodes, and the content of the application in a strip at its top.

#### Scenario: Edge inside of a group
- **WHEN** two connected nodes are in a group
- **THEN** the edge between them is visible, and a click on it selects it

#### Scenario: Click the free area
- **WHEN** the user clicks the area of a group where neither a node nor an edge is
- **THEN** the innermost group there gets selected

#### Scenario: Button in the title
- **WHEN** a node covers a button in the title of a group and the user clicks there
- **THEN** the node gets selected and the button does not react

#### Scenario: Rectangle in a group
- **WHEN** the user drags with Shift held, beginning in the free area of a group
- **THEN** a selection rectangle appears and the group stays

### Requirement: Drag into and out of groups
The canvas SHALL put dragged nodes into the innermost group under the pointer when the user lets go, or out of all groups, as one step of the history together with the movement, unless the application switches this off.

#### Scenario: Into a group
- **WHEN** the user drags a node over a group and lets go
- **THEN** the group was marked meanwhile, the node is in it, and one undo takes back both the place and the group

#### Scenario: Out of it
- **WHEN** the user drags a node out of its group to empty space
- **THEN** it is in no group

#### Scenario: Group and content selected
- **WHEN** a group and a node in it are selected and the user drags them
- **THEN** both have moved by the same distance and the node is still in the group

#### Scenario: Escape
- **WHEN** the user presses Escape while a group is marked
- **THEN** nothing has changed

#### Scenario: Switched off
- **WHEN** the application has switched this off
- **THEN** the user can move nodes over groups, and none changes its group

### Requirement: Stay inside
The canvas SHALL keep a node inside its group while the user moves or resizes it if the application asks for it.

#### Scenario: Beyond the border
- **WHEN** the user drags such a node far to the right of its group
- **THEN** it stops at the right border and is still in the group

#### Scenario: Arrow key
- **WHEN** it is at the border and the user presses the arrow key in that direction
- **THEN** it stays where it is
