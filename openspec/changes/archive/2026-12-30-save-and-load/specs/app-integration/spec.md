# app-integration Specification

## ADDED Requirements

### Requirement: Load into a canvas
Clotho SHALL let the application replace the graph of a canvas at any time, and end the current gesture with it.

#### Scenario: Load during a drag
- **WHEN** the application loads a document while the user drags a node, and the document has a node with the same id
- **THEN** the loaded node stays in its place, also when the user moves on and lets go

#### Scenario: Refused document
- **WHEN** the application loads a document that is refused while the user drags a node
- **THEN** the drag goes on
