# saved-graph Specification

## ADDED Requirements

### Requirement: Save groups
The core SHALL save which node is in which group, and refuse documents in which this is not a tree.

#### Scenario: There and back
- **WHEN** a graph with nested groups is saved and loaded
- **THEN** every node is in the same group as before

#### Scenario: Broken document
- **WHEN** a document has a node whose group is missing, is not a group or is part of a circle
- **THEN** it does not load, and the error names the node

#### Scenario: Document from an earlier version
- **WHEN** a document says nothing about groups
- **THEN** it loads, and no node is in a group
