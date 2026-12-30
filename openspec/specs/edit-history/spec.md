# edit-history Specification

## Purpose

Lets changes to the graph be undone and redone, in steps that match what a user understands as one action.

## Requirements

### Requirement: Undo changes
The core SHALL undo every change to nodes, handles, edges and the application's data so that the graph equals its earlier state, including ids and order.

#### Scenario: A removed node comes back
- **WHEN** a connected node is removed and the removal is undone
- **THEN** the node, its data and its edges are back with the same ids and at the same place in the order

#### Scenario: Nothing left to undo
- **WHEN** there is no step and the application calls undo
- **THEN** the graph stays unchanged and the core reports that nothing happened

### Requirement: Redo changes
The core SHALL redo undone steps until a new change is made.

#### Scenario: Back and forth
- **WHEN** five steps are undone and then redone five times
- **THEN** the graph equals its state before the first undo

#### Scenario: New change after undo
- **WHEN** a step is undone and a new change follows
- **THEN** the old step can no longer be redone

### Requirement: Changes that belong together
The core SHALL let the application group several changes into one step.

#### Scenario: Drag nodes
- **WHEN** three nodes are moved in 200 intermediate steps during a drag
- **THEN** a single undo brings all three back to where they started

#### Scenario: The result equals the start
- **WHEN** a node is dragged and dropped where it started
- **THEN** no step is recorded

### Requirement: Cancel an open step
The core SHALL discard an open group on request and return the graph to its state before the group began.

#### Scenario: Cancel a drag
- **WHEN** the user cancels a drag
- **THEN** all nodes are back where they started, and undo and redo offer the same steps as before the drag

#### Scenario: Undo during a drag
- **WHEN** the application calls undo while a group is open
- **THEN** nothing changes and the core reports that nothing happened

### Requirement: Limited history
The core SHALL keep at most an adjustable number of steps, 200 by default, and drop the oldest when there are more.

#### Scenario: Limit exceeded
- **WHEN** 201 steps were made with the default limit
- **THEN** the last 200 can be undone and the first cannot

### Requirement: Viewport and selection are not part of the history
The core SHALL not record changes to the viewport and the selection as steps.

#### Scenario: Zoom after a change
- **WHEN** a node is moved, the view is zoomed and undo is called
- **THEN** the node is back where it started and the zoom level stays
