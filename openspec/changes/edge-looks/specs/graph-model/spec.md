# graph-model Specification

## ADDED Requirements

### Requirement: Reconnect an edge
The core SHALL move an edge to other handles under the same rules as for new edges, keep its id, its data and its place in the order, and record this as one step of the history.

#### Scenario: Other target
- **WHEN** an application moves the target of an edge from B to C
- **THEN** the edge leads to C with the same id and data, and one undo brings it back to B

#### Scenario: Already connected
- **WHEN** another edge already leads from A to C
- **THEN** moving fails with that reason and the edge stays at B

#### Scenario: Same place
- **WHEN** an edge is moved to where it already is
- **THEN** it succeeds and the history gets no new step
