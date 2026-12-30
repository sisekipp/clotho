# canvas-input Specification

## Purpose

Defines how mouse and keyboard change the graph, the selection and the view, so that every editor built with Clotho works the same on the desktop and in the browser.

## Requirements

### Requirement: Select by click
The canvas SHALL select the clicked node or edge as the only element, and clear the selection on a click on empty space.

#### Scenario: Click on an edge
- **WHEN** the user clicks at most 6 view points away from an edge and there is no node at that spot
- **THEN** only this edge is selected

#### Scenario: Extend the selection
- **WHEN** A is selected and the user clicks B while holding the Cmd key (macOS) or the Ctrl key (elsewhere)
- **THEN** A and B are selected, and a second such click on B takes B out again

### Requirement: Select by rectangle
The canvas SHALL show a rectangle while the user drags on empty space with the Shift key held, and select all nodes it fully contains.

#### Scenario: Rectangle over two nodes
- **WHEN** the user draws a rectangle around two connected nodes
- **THEN** both nodes and the edge between them are selected and the view has not moved

### Requirement: Drag the selection together
The canvas SHALL move all selected nodes when a selected node is dragged, and record the drag as one step of the history.

#### Scenario: Drag three nodes
- **WHEN** three nodes are selected, the user drags one of them and then triggers undo once
- **THEN** all three move by the same distance during the drag and are back where they started afterwards

#### Scenario: Drag a node that is not selected
- **WHEN** A is selected and the user drags B
- **THEN** B becomes the only selection and only B moves

#### Scenario: Jitter while clicking
- **WHEN** the pointer moves by at most 3 view points between pressing and letting go
- **THEN** that counts as a click and no node moves

### Requirement: Connect in both directions
The canvas SHALL let a connection be dragged from source to target as well as from target to source, and on letting go use the nearest handle within 20 view points.

#### Scenario: Starting at the target
- **WHEN** the user drags from the target of B to the source of A
- **THEN** an edge from A to B is created

#### Scenario: Just missed
- **WHEN** the user lets go 15 view points away from a matching handle
- **THEN** the edge to this handle is created

### Requirement: Cancel a gesture
The canvas SHALL cancel a drag, connection or selection rectangle in progress with the Escape key and restore the state before it.

#### Scenario: Escape while dragging
- **WHEN** the user presses Escape while dragging a node and then keeps moving the mouse
- **THEN** the node is back where it started and stays there, and there is no new step in the history

#### Scenario: The window loses the pointer
- **WHEN** the system cancels the drag
- **THEN** the effect is the same as with Escape

### Requirement: Keyboard shortcuts
The canvas SHALL, while it has keyboard focus, delete the selection on Delete and Backspace, undo on Cmd/Ctrl+Z, redo on Cmd/Ctrl+Shift+Z, select everything on Cmd/Ctrl+A, and copy, cut and paste on Cmd/Ctrl+C, X and V.

#### Scenario: Delete and bring back
- **WHEN** the user clicks a node, presses Backspace and then Cmd/Ctrl+Z
- **THEN** the node is back with its edges

#### Scenario: Text field in a node
- **WHEN** the user presses Backspace in a text field inside a node
- **THEN** only the text changes and no node is deleted

#### Scenario: Copy text in a node
- **WHEN** the user copies and pastes in a text field inside a node
- **THEN** only the text is copied and pasted, and no node is added

#### Scenario: Copy in view-only mode
- **WHEN** view-only mode is on and the user copies, cuts or pastes
- **THEN** copying works and the graph stays unchanged

#### Scenario: Paste during a drag
- **WHEN** the user pastes or cuts while dragging a node
- **THEN** nothing happens

### Requirement: Controls in nodes
The canvas SHALL let buttons, text fields and other controls in a node's content react themselves, without dragging the node.

#### Scenario: Button in a node
- **WHEN** the user presses a button in a node and moves the pointer slightly while doing so
- **THEN** the button fires or not, as is usual for buttons in `ui`, and the node does not move

#### Scenario: Free spot in a node
- **WHEN** the user drags at a spot of the content without a control
- **THEN** the node moves

### Requirement: View only
The canvas SHALL, at the application's request, allow panning, zooming and selecting but prevent every change to the graph.

#### Scenario: Drag in view-only mode
- **WHEN** view-only mode is on and the user drags a node or presses Backspace
- **THEN** the graph stays unchanged
