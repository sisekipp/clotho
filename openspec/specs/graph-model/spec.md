# graph-model Specification

## Purpose

Holds a graph of nodes, handles and edges together with the application's data, and makes sure that it is valid after every change.

## Requirements

### Requirement: Nodes with their own data
The core SHALL accept nodes with a position, a size, handles and data of a type chosen by the application, and return them unchanged.

#### Scenario: Add and read a node
- **WHEN** an application adds a node with its own data and reads it by its id
- **THEN** it gets back the same position, size, handles and data

#### Scenario: Invalid measurements
- **WHEN** a position or size is not a finite number, or a size is negative
- **THEN** the core reports a failure and the graph stays unchanged

### Requirement: Permanent ids
The core SHALL give every node and every edge an id that never changes and is never reused for another element in the same graph.

#### Scenario: Another node is removed
- **WHEN** a node is removed
- **THEN** the ids of all remaining nodes still lead to the same nodes

#### Scenario: Outdated id
- **WHEN** an application uses the id of a removed node after new nodes were added
- **THEN** the core reports that the node does not exist and changes no other node

### Requirement: Fixed order
The core SHALL return nodes and edges in the order in which they were added.

#### Scenario: Remove from the middle
- **WHEN** node B of the nodes A, B and C is removed
- **THEN** the core returns A before C

### Requirement: Connections between handles
The core SHALL create an edge only from an existing source to an existing target, and report a refused connection with its reason without changing the graph.

#### Scenario: Valid connection
- **WHEN** an application connects a source of A to a target of B
- **THEN** exactly one edge between these two handles is created

#### Scenario: Wrong direction
- **WHEN** an application connects two sources
- **THEN** the connection is refused with the reason "wrong direction"

#### Scenario: The connection exists already
- **WHEN** there is an edge between the same two handles
- **THEN** the connection is refused with the reason "exists already"

#### Scenario: Second handle of the same node
- **WHEN** A and B are connected and the application connects another source of A to the same target of B
- **THEN** a second edge is created

### Requirement: No connection from a node to itself
The core SHALL refuse to connect a node to itself unless the application explicitly allows it.

#### Scenario: Default
- **WHEN** an application without further settings connects the source of a node to its own target
- **THEN** the connection is refused with the reason "same node"

### Requirement: Custom connection rules
The core SHALL let the application refuse an otherwise valid connection based on the two nodes and handles.

#### Scenario: Data types do not match
- **WHEN** the application's rule refuses a connection between a number and a text
- **THEN** no edge is created and the reason is "refused by the application"

#### Scenario: Check ahead
- **WHEN** an interface asks during a drag whether a connection would be allowed
- **THEN** it gets the same answer as when connecting, and the graph stays unchanged

### Requirement: No dangling edges
The core SHALL remove all edges attached to a node or handle together with it.

#### Scenario: A connected node is removed
- **WHEN** a node with three edges is removed
- **THEN** the node and exactly these three edges are gone

#### Scenario: A handle disappears
- **WHEN** the application changes a node's handles and a connected handle is no longer among them
- **THEN** the edges of that handle are removed and the node's other edges stay

### Requirement: Large graphs
The core SHALL finish moving, removing or connecting a single node in a graph with 10,000 nodes and 12,000 edges within 4 milliseconds on the reference device.

#### Scenario: Single node
- **WHEN** a node in the middle of this graph is removed
- **THEN** the change is finished after at most 4 milliseconds
