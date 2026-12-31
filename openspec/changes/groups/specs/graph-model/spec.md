# graph-model Specification

## ADDED Requirements

### Requirement: Nodes in groups
The core SHALL let the application make a node a group and put other nodes into it, also groups, and refuse everything that is not a tree.

#### Scenario: Not a group
- **WHEN** the application puts a node into one that is not a group
- **THEN** the core refuses it with the reason and changes nothing

#### Scenario: Circle
- **WHEN** group B is in group A, and the application puts A into B or into itself
- **THEN** the core refuses it with the reason and changes nothing

#### Scenario: No longer a group
- **WHEN** the application takes away the option that makes a node a group, and nodes are in it
- **THEN** these nodes are in the next group around it, or in none, and one undo restores both

### Requirement: A group and its content
The core SHALL move, delete, hide and reorder a group together with everything in it, each as one step of the history.

#### Scenario: Move
- **WHEN** group A holds group B, B holds a node, and the application moves A by 30
- **THEN** all three have moved by 30, and one undo takes it back

#### Scenario: Delete
- **WHEN** the application removes A
- **THEN** B, the node and all their edges are gone, and one undo brings back everything, also who is in which group

#### Scenario: Locked node in a deleted group
- **WHEN** the selection is a group that holds a locked node, and it is deleted
- **THEN** the locked node is still there and in no deleted group

#### Scenario: Hide
- **WHEN** A is hidden and shown again
- **THEN** its content was hidden meanwhile, and a node in it that was hidden before still is

### Requirement: Make and dissolve groups
The core SHALL put given nodes into a new group around them, dissolve a group without its content, and fit a group to its content, each as one step of the history.

#### Scenario: Group three nodes
- **WHEN** the application makes a group of three nodes with a margin of 20
- **THEN** the group is 20 larger than their bounds on each side, plus the title at the top, and holds all three

#### Scenario: Nodes from one group
- **WHEN** all three nodes were in the same group before
- **THEN** the new group is in that group

#### Scenario: Dissolve
- **WHEN** the application dissolves a group
- **THEN** its nodes keep their place and are in the next group around it, or in none
