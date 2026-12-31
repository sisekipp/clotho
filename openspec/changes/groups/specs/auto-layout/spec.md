# auto-layout Specification

## ADDED Requirements

### Requirement: Arrange groups
The core SHALL arrange the content of every group on its own, fit the group around it, and arrange the group like a node.

#### Scenario: Nothing in the way
- **WHEN** a graph with nested groups is arranged
- **THEN** every node lies inside of its group and below the title, and no two nodes of the same group overlap

#### Scenario: Edge between two groups
- **WHEN** an edge runs from a node in group A to a node in group B
- **THEN** A lies before B in the direction of the layout

#### Scenario: Empty group
- **WHEN** a group holds nothing
- **THEN** it keeps its size
