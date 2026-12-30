# grid Specification

## Purpose

Gives people something to go by when they place nodes, and lines nodes up without effort.

## ADDED Requirements

### Requirement: Show a grid
The canvas SHALL draw a grid of dots or lines below edges and nodes if the application asks for it, fixed to the world.

#### Scenario: Pan and zoom
- **WHEN** a node lies on a grid point and the user pans or zooms
- **THEN** it still lies on that point

#### Scenario: Default
- **WHEN** the application sets no grid
- **THEN** the canvas draws none and nodes move freely

#### Scenario: Light and dark
- **WHEN** the application switches between the light and the dark theme
- **THEN** the grid can be made out in both and is weaker than the edges

### Requirement: Readable at every zoom level
The canvas SHALL leave out rows and columns evenly when zooming out, so that the visible ones are at least 12 view points apart.

#### Scenario: Zoomed out
- **WHEN** the gap is 20 world units and the zoom level is 0.25
- **THEN** the canvas shows every fourth row and column, 20 view points apart

### Requirement: Snap while dragging
The canvas SHALL, if the application turns this on, move the dragged node so that its top left corner lies on a grid point, and move all other selected nodes by the same distance.

#### Scenario: Drag one node
- **WHEN** the gap is 20 and the user drags a node from (0, 0) by (33, 8)
- **THEN** it shows at (40, 0) during the drag and stays there on letting go

#### Scenario: Drag a group
- **WHEN** A at (0, 0) and B at (105, 7) are selected and the user drags A to (20, 20)
- **THEN** B is at (125, 27)

#### Scenario: Less than half a step
- **WHEN** a node lies on the grid and the user drags it by less than half a gap
- **THEN** it stays where it is and the history gets no new step

#### Scenario: Snap to a hidden grid
- **WHEN** the application hides the grid but leaves snapping on
- **THEN** nodes snap as before

### Requirement: Smooth with a grid
The canvas SHALL keep the 95th percentile of the time between two frames at no more than 16.7 ms on the reference device with 500 nodes, 600 edges and a visible grid.

#### Scenario: Pan in Chrome
- **WHEN** the benchmark pans for 10 seconds with the grid visible
- **THEN** 95 percent of the frames take at most 16.7 ms
