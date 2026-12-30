# auto-layout Specification

## Purpose

Arranges the nodes of a graph so that its direction is easy to read, without the application having to work out positions.

## Requirements

### Requirement: Arrange in layers
The layout SHALL place every node behind all nodes that it gets an edge from, in the chosen direction: from left to right or from top to bottom.

#### Scenario: Chain
- **WHEN** A leads to B and B leads to C, and the direction is from left to right
- **THEN** B starts to the right of the end of A, and C to the right of the end of B

#### Scenario: Shortcut over a layer
- **WHEN** A leads to B, B leads to C, and A also leads to C
- **THEN** C is behind B

### Requirement: No overlap
The layout SHALL keep at least the chosen distances between nodes, whatever their sizes.

#### Scenario: Different sizes
- **WHEN** a graph has nodes of different widths and heights
- **THEN** no two nodes are closer to each other than the chosen distance

### Requirement: Any graph
The layout SHALL arrange every graph that the core accepts, including cycles, several separate parts and single nodes.

#### Scenario: Cycle
- **WHEN** A leads to B and B leads back to A
- **THEN** both are arranged without overlapping

#### Scenario: Separate parts
- **WHEN** the graph consists of two parts without an edge between them
- **THEN** the parts lie next to each other without mixing

### Requirement: Few crossings
The layout SHALL order the nodes within a layer so that edges cross as little as it can achieve in a limited number of passes, and never more often than in the order of the graph.

#### Scenario: Avoidable crossing
- **WHEN** A leads to D and B leads to C, with A and B in one layer and C and D in the next
- **THEN** the two edges do not cross

### Requirement: One step in the history
The layout SHALL be a single change that undo takes back completely, and keep nodes, edges, data and selection.

#### Scenario: Undo
- **WHEN** the application arranges 500 nodes and the user presses undo once
- **THEN** every node is back at its earlier place

#### Scenario: Already arranged
- **WHEN** the application arranges a graph twice in a row
- **THEN** the second time changes nothing and creates no step in the history

### Requirement: Same result everywhere
The layout SHALL place the same graph at the same positions on the desktop and in the browser.

#### Scenario: Both builds
- **WHEN** the same graph is arranged natively and as WebAssembly
- **THEN** all positions are identical
