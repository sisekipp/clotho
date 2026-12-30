# canvas-input Specification

## ADDED Requirements

### Requirement: Reconnect by dragging
The canvas SHALL move the end of a selected edge when the user drags it from its handle to another one, and leave the edge unchanged if the user lets go anywhere else.

#### Scenario: Move the target
- **WHEN** the user selects an edge and drags its end from B to a free input of C
- **THEN** the edge leads to C, and one undo brings it back to B

#### Scenario: Let go over empty space
- **WHEN** the user drags the end of a selected edge to empty space and lets go
- **THEN** the edge is as before and the history gets no new step

#### Scenario: Edge not selected
- **WHEN** no edge at a handle is selected and the user drags from this handle
- **THEN** a new edge starts, as before

#### Scenario: Refused by the application
- **WHEN** the application's rule refuses the new connection
- **THEN** the preview shows this while dragging, and letting go changes nothing

#### Scenario: Cancel
- **WHEN** the user presses Escape while dragging the end of an edge
- **THEN** the edge is as before
