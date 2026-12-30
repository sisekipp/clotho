# node-canvas Specification

## Purpose

Shows a graph of nodes and edges on a surface that can be panned and zoomed freely, and lets users manipulate it directly, on the desktop and in the browser with the same behavior.

## Requirements

### Requirement: Free placement of nodes
The canvas SHALL show every node at any x/y position in world coordinates, including negative coordinates and nodes that are only partly in the visible area.

#### Scenario: A node sticks out at the top left
- **WHEN** a node lies so that its top left corner is to the left of and above the visible area
- **THEN** exactly the part that falls into the visible area is shown
- **AND** the visible part reacts to the pointer

#### Scenario: A node is completely outside
- **WHEN** a node lies completely outside the visible area
- **THEN** it is not visible and does not catch pointer input

### Requirement: Move nodes
The canvas SHALL move a node with the pointer so that the grabbed spot stays under the pointer at every zoom level.

#### Scenario: Move at half size
- **WHEN** the zoom level is 0.5 and the user drags a node 100 view points to the right
- **THEN** the node's x position changes by 200 world units

#### Scenario: The pointer leaves the node
- **WHEN** the user moves the pointer faster than the node follows during a drag, or leaves the surface
- **THEN** the node keeps following until the user lets go

### Requirement: Pan the view
The canvas SHALL pan the view when the user drags on empty space, without changing the world coordinates of the nodes.

#### Scenario: Drag on empty space
- **WHEN** the user drags 50 view points to the left on empty space
- **THEN** all nodes and edges move 50 view points to the left
- **AND** the stored positions of the nodes stay the same

### Requirement: Zoom around the pointer
The canvas SHALL zoom with the wheel between the zoom levels 0.1 and 4 and keep the world point under the pointer in place.

#### Scenario: Zoom in over a node
- **WHEN** the pointer is over a node and the user zooms in
- **THEN** the same spot of the node stays under the pointer

#### Scenario: Limit reached
- **WHEN** the zoom level is 4 and the user zooms in further
- **THEN** the view does not change

### Requirement: Sharp text
The canvas SHALL show the text in nodes sharply from zoom level 0.3 as soon as the user stops zooming. Below that, it SHALL leave the text out because it is no longer readable.

#### Scenario: After zooming
- **WHEN** the user zooms to a level of 0.3 or more and then stops
- **THEN** after at most 200 milliseconds the text is rasterized at the size of that zoom level, not enlarged or shrunk

### Requirement: Hit areas follow the zoom
The canvas SHALL let nodes and handles react to the pointer exactly where they are shown, at every zoom level.

#### Scenario: Enlarged node
- **WHEN** a node is enlarged 2.5 times and the user grabs a spot that belongs to the node only when enlarged
- **THEN** that node is grabbed

### Requirement: Connect nodes
The canvas SHALL create an edge when the user drags from the output of one node to the input of another, and show a preview of the edge meanwhile.

#### Scenario: Valid connection
- **WHEN** the user starts at the output of node A and lets go over the input of node B
- **THEN** exactly one edge from A to B is created

#### Scenario: Let go on empty space
- **WHEN** the user lets go of the connection on empty space
- **THEN** no edge is created and the preview disappears

#### Scenario: The connection exists already
- **WHEN** the user connects A and B again in the same direction
- **THEN** no second edge is created

### Requirement: Draw all edges
The canvas SHALL draw every edge that runs through the visible area as a curve between its handles, regardless of the number of edges.

#### Scenario: Many edges at once
- **WHEN** 600 edges are visible at the same time
- **THEN** all 600 are drawn and none is silently left out

#### Scenario: A node is moved
- **WHEN** the user moves a connected node
- **THEN** its edges follow in the same frame

### Requirement: Smooth operation
The canvas SHALL finish 95 percent of the frames within 16.7 milliseconds while panning, zooming and dragging with 500 nodes and 600 edges on the reference device, on the desktop and in the browser.

#### Scenario: Whole graph visible
- **WHEN** the graph is zoomed out so far that all 500 nodes are visible, and the user pans the view for ten seconds
- **THEN** the 95th percentile of the frame time is at most 16.7 milliseconds

### Requirement: Same behavior on the desktop and in the browser
The canvas SHALL turn the same sequence of inputs into the same graph and the same view on the desktop and in the browser.

#### Scenario: Same sequence of inputs
- **WHEN** the same sequence of panning, zooming and connecting runs on both platforms
- **THEN** node positions, edges, zoom level and offset match

### Requirement: Handles as set by the application
The canvas SHALL draw every handle on the side and at the place of the node given in the graph, and let edges begin and end exactly there.

#### Scenario: Two sources on the right
- **WHEN** a node has two sources on its right side at one quarter and three quarters of the height
- **THEN** both are shown at these places and their edges begin there

#### Scenario: Handles at the top and bottom
- **WHEN** an edge leads from a handle at the bottom to a handle at the top
- **THEN** the curve leaves the first node downward and reaches the second from above

### Requirement: Show the selection
The canvas SHALL show selected nodes and edges clearly differently from those that are not selected.

#### Scenario: Node and edge selected
- **WHEN** a node and an edge are selected
- **THEN** both look visibly different from the others

### Requirement: Show whether a connection is possible
The canvas SHALL show while connecting whether letting go at the current spot creates an edge.

#### Scenario: Allowed and forbidden target
- **WHEN** the user drags a connection first over an allowed handle and then over a forbidden one
- **THEN** the preview looks different in the two cases

### Requirement: Order of the nodes
The canvas SHALL draw overlapping nodes in the order of the graph and give input to the topmost node under the pointer.

#### Scenario: Two nodes overlap
- **WHEN** B was added after A and the user clicks where they overlap
- **THEN** B is on top and gets selected
