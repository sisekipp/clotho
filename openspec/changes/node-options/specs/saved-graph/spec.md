# saved-graph Specification

## ADDED Requirements

### Requirement: Save the options
The core SHALL save the options of every node with the graph and load documents that have none.

#### Scenario: There and back
- **WHEN** a graph has a locked, a hidden and a raised node, and is saved and loaded
- **THEN** all three are as before

#### Scenario: Document from an earlier version
- **WHEN** a document has no options
- **THEN** it loads, and every node has the options of a new one

#### Scenario: Invalid limits
- **WHEN** a document has limits that the core would refuse
- **THEN** it does not load, and the error names the node
