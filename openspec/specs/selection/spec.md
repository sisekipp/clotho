# selection Specification

## Purpose

Keeps track of which nodes and edges are selected and lets applications work on the selected elements together.

## Requirements

### Requirement: Select nodes and edges
The core SHALL replace, extend, toggle and clear a selection of nodes and edges.

#### Scenario: Replace the selection
- **WHEN** A is selected and the application replaces the selection with B
- **THEN** only B is selected

#### Scenario: Toggle a single element
- **WHEN** A and B are selected and the application toggles A
- **THEN** only B is still selected

### Requirement: Select by rectangle
The core SHALL select all nodes that a rectangle in world coordinates fully contains or, on request, all nodes it touches.

#### Scenario: Partly covered
- **WHEN** the rectangle covers all of A and only half of B
- **THEN** only A is selected by default, and A and B are selected when touching counts

#### Scenario: Rectangle drawn towards the top left
- **WHEN** the rectangle is drawn from the bottom right to the top left
- **THEN** the selection is the same as in the opposite direction

#### Scenario: Edges in the rectangle
- **WHEN** the rectangle selects A and B and the two are connected
- **THEN** the edge between A and B is selected too, but an edge from A to a node that is not selected is not

### Requirement: Delete the selection
The core SHALL delete all selected nodes and edges, together with attached edges, in a single step of the history.

#### Scenario: Delete several nodes
- **WHEN** three selected nodes are deleted and undo is called once
- **THEN** all three nodes and their edges are back

#### Scenario: Delete everything
- **WHEN** everything is selected and deleted in a graph with 10,000 nodes and 12,000 edges
- **THEN** deleting and undoing each take at most 100 milliseconds on the reference device

### Requirement: The selection stays valid
The core SHALL take elements out of the selection as soon as they are no longer in the graph.

#### Scenario: A selected node disappears
- **WHEN** a selected node is removed or its addition is undone
- **THEN** the selection no longer contains it

#### Scenario: A node comes back
- **WHEN** the removal of a selected node is undone
- **THEN** the node is back and not selected
