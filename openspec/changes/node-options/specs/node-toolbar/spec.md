# node-toolbar Specification

## ADDED Requirements

### Requirement: Controls next to a node
The canvas SHALL show controls of the application on a chosen side of a node, centered and in the same size at every zoom, above all nodes.

#### Scenario: Zoom out
- **WHEN** a node has a toolbar and the user zooms from 1 to 0.3
- **THEN** the toolbar has the same size and distance to the node as before

#### Scenario: Drag
- **WHEN** the user drags or resizes the node
- **THEN** the toolbar stays next to it

#### Scenario: Out of view
- **WHEN** the middle of the chosen side is outside of the canvas, or the node is hidden or gone
- **THEN** the toolbar is not shown

### Requirement: Keep presses in the toolbar
The toolbar SHALL catch input in its own area only.

#### Scenario: Between two buttons
- **WHEN** the toolbar covers another node and the user presses between two of its buttons
- **THEN** the selection stays as it is

#### Scenario: Button
- **WHEN** the user presses a button in the toolbar
- **THEN** the application gets its message, and the selection stays as it is
