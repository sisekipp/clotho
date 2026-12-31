# selection Specification

## MODIFIED Requirements

### Requirement: Delete the selection
The core SHALL delete all selected nodes and edges, together with attached edges, in a single step of the history, except for locked nodes.

#### Scenario: Delete several nodes
- **WHEN** three selected nodes are deleted and undo is called once
- **THEN** all three nodes and their edges are back

#### Scenario: Delete everything
- **WHEN** everything is selected and deleted in a graph with 10,000 nodes and 12,000 edges
- **THEN** deleting and undoing each take at most 100 milliseconds on the reference device

#### Scenario: One of them is locked
- **WHEN** a locked and another node are selected and the selection is deleted
- **THEN** only the locked one is left, and the edge between them is gone
