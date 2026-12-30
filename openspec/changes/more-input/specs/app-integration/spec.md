# app-integration Specification

## ADDED Requirements

### Requirement: Report clicks
Clotho SHALL tell the application about right clicks and double clicks, with the place and with the node, edge or handle that was hit, if any.

#### Scenario: Right click on a node
- **WHEN** A and B are selected and the user clicks A with the right button
- **THEN** the application learns of a right click on A with its place, and both stay selected

#### Scenario: Right click on something else
- **WHEN** A is selected and the user clicks an edge with the right button
- **THEN** only the edge is selected and the application learns of the right click on it

#### Scenario: Double click on empty space
- **WHEN** the user double clicks empty space
- **THEN** the application learns of it and can add a node at this place of the world

#### Scenario: Control in a node
- **WHEN** the user double clicks a button in a node
- **THEN** the button reacts and the application learns of no double click

#### Scenario: Nobody asks
- **WHEN** the application does not ask for events
- **THEN** a right click changes at most the selection

### Requirement: Report dropped edges
Clotho SHALL tell the application when the user lets go of a new edge where there is no handle, with the handle it began at and the place.

#### Scenario: Add a matching node
- **WHEN** the user drags from a source and lets go over empty space
- **THEN** the application learns of the source and the place, and can add a node there and connect it

#### Scenario: Refused target
- **WHEN** the user lets go over a handle that the application's rule refuses
- **THEN** no edge is created and the application learns of no dropped edge

#### Scenario: Escape
- **WHEN** the user cancels the new edge
- **THEN** the application learns of nothing

### Requirement: Tell what is under the pointer
Clotho SHALL, if the application asks for it, tell what node, edge or handle is under the pointer, and send a message only when this changes.

#### Scenario: Highlight an edge
- **WHEN** the application draws the edge under the pointer wider and the pointer moves onto an edge
- **THEN** this edge becomes wider, and is as before after the pointer has left it or the canvas

#### Scenario: Not asked for
- **WHEN** the application does not ask for it and the pointer moves without a pressed button
- **THEN** the canvas sends no messages
