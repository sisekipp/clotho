# copy-paste Specification

## ADDED Requirements

### Requirement: Copy groups
The core SHALL copy a selected group with everything in it, and paste nodes into the pasted copy of their group.

#### Scenario: Paste a group
- **WHEN** a group with two connected nodes is copied and pasted
- **THEN** there is a second group that holds two new nodes and an edge between them, and the first is unchanged

#### Scenario: Only a node inside
- **WHEN** a node in a group is copied without the group and pasted
- **THEN** the new node is in no group
