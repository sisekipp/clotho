# node-canvas Specification

## MODIFIED Requirements

### Requirement: Draw all edges
The canvas SHALL draw every edge that runs through the visible area between its handles in the shape that the application chose for it, regardless of the number of edges.

#### Scenario: Many edges at once
- **WHEN** 600 edges are visible at the same time
- **THEN** all 600 are drawn and none is silently left out

#### Scenario: A node is moved
- **WHEN** the user moves a connected node
- **THEN** its edges follow in the same frame
