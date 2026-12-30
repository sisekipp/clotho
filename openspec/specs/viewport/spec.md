# viewport Specification

## Purpose

Describes the section and zoom level at which a graph is viewed, and converts between world and view coordinates.

## Requirements

### Requirement: Convert between world and view
The core SHALL convert points and rectangles between world and view coordinates in both directions.

#### Scenario: There and back
- **WHEN** a visible world point within ±100,000 is converted to view coordinates and back
- **THEN** the result differs by at most 0.1 world units

### Requirement: Pan the view
The core SHALL move the view by a distance in view points, regardless of the zoom level.

#### Scenario: Pan at double size
- **WHEN** the zoom level is 2 and the view is moved 50 view points to the right
- **THEN** every world point appears 50 view points further to the right

### Requirement: Zoom around a point
The core SHALL zoom around a view point so that the world point under it stays in place, and keep the zoom level within adjustable limits, 0.1 and 4 by default.

#### Scenario: The point stays in place
- **WHEN** the view is zoomed around a view point
- **THEN** the same world point is under it afterwards, within 0.5 view points

#### Scenario: Limit reached
- **WHEN** the upper limit is reached and the view is zoomed in further
- **THEN** the view does not change

#### Scenario: Invalid factor
- **WHEN** the zoom factor is zero, negative or not a finite number
- **THEN** the view does not change

### Requirement: Fit the graph
The core SHALL adjust the view so that all or the selected nodes fit into an area, centered and with the desired padding, as far as the zoom limits allow.

#### Scenario: Whole graph
- **WHEN** a graph is fitted into an area of 1200 × 800 view points with a padding of 40, and the zoom level this needs is within the limits
- **THEN** all nodes are fully visible and at least 40 view points away from the border

#### Scenario: Empty graph or empty area
- **WHEN** there is no node or the area leaves no room
- **THEN** the view does not change

### Requirement: Find visible nodes
The core SHALL tell which nodes are in the visible section, so that an interface only has to draw those.

#### Scenario: Partly visible
- **WHEN** only a corner of a node reaches into the section
- **THEN** it is one of the visible nodes
