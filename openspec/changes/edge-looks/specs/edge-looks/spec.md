# edge-looks Specification

## Purpose

Lets applications show with the look of an edge what it means, and lets people read and click it whatever it looks like.

## ADDED Requirements

### Requirement: Choose the look per edge
The canvas SHALL let the application choose shape, arrowheads, color, width, dashes and pulses for every edge from the edge and its data, and draw plain curves if the application chooses nothing.

#### Scenario: Two kinds of edges
- **WHEN** the application draws edges with one kind of data dashed and all others solid
- **THEN** both kinds show side by side, and an edge changes its look in the same frame as its data

#### Scenario: Nothing chosen
- **WHEN** an application does not mention the look of edges
- **THEN** its edges look as before

### Requirement: Shapes
The canvas SHALL offer curves, straight lines and steps with rounded corners, all between the same two handles.

#### Scenario: Step to a target on the right
- **WHEN** an edge with steps leads from the right side of A to the left side of B, further right and lower
- **THEN** it runs horizontally, vertically and horizontally again, with rounded corners

#### Scenario: Step to a target behind
- **WHEN** B lies to the left of A
- **THEN** the edge still leaves A to the right and arrives at B from the left

### Requirement: Own path
The canvas SHALL let an edge run through points that the application gives, and treat it like any other edge in all other respects.

#### Scenario: Through two points
- **WHEN** the application gives an edge two points beside the direct way
- **THEN** the edge runs from its source through both to its target

#### Scenario: Click, label and arrowhead
- **WHEN** an edge with an own path has a label and an arrowhead
- **THEN** the label sits in the middle of the path, the arrowhead follows its last piece, and a click on the path selects the edge

#### Scenario: Drag a node
- **WHEN** the application calculates the path from the ends of the edge and the user drags one of its nodes
- **THEN** the path follows in the same frame

### Requirement: Own drawing
The canvas SHALL let the application draw along an edge with everything the drawing surface of `ui` offers, on top of the line or instead of it.

#### Scenario: Instead of the line
- **WHEN** the application hides the line of an edge and draws its own
- **THEN** only the own drawing shows, and a click on the path still selects the edge

#### Scenario: Pan and zoom
- **WHEN** the user pans or zooms
- **THEN** the own drawing stays on the edge

### Requirement: Arrowheads
The canvas SHALL draw an open or filled arrowhead at either end if the application asks for it, in the color of the edge, with the tip at the outside of the handle.

#### Scenario: Arrow at the target
- **WHEN** an edge has a filled arrowhead at its end
- **THEN** the arrowhead points at the target handle and is not hidden by it

#### Scenario: Selected edge
- **WHEN** an edge with an arrowhead is selected
- **THEN** the line and the arrowhead both have the color of the selection

### Requirement: Pulses
The canvas SHALL let pulses move along an edge from source to target if the application asks for it, without the application drawing again.

#### Scenario: Nobody touches the graph
- **WHEN** an edge has pulses and there is no input
- **THEN** they keep moving toward the target

#### Scenario: Without pulses
- **WHEN** no visible edge has pulses and there is no input
- **THEN** the canvas causes no new frames

### Requirement: Labels
The canvas SHALL place content of the application centered on the middle of an edge and scale it with the zoom.

#### Scenario: Move a node
- **WHEN** the user drags a node whose edge has a label
- **THEN** the label stays in the middle of the edge during the drag

#### Scenario: Click a label
- **WHEN** the user clicks a label outside of its buttons
- **THEN** its edge is selected

#### Scenario: Button in a label
- **WHEN** the user clicks a button in a label
- **THEN** the application gets the message of the button and the selection stays

### Requirement: Click what is visible
The canvas SHALL select an edge by a click on its visible line, whatever its shape.

#### Scenario: Corner of a step
- **WHEN** the user clicks the vertical part of an edge with steps
- **THEN** the edge is selected

#### Scenario: Where a curve would be
- **WHEN** the user clicks beside a straight edge, where it would run as a curve
- **THEN** the edge is not selected

### Requirement: Smooth with arrowheads
The canvas SHALL keep the 95th percentile of the time between two frames at no more than 16.7 ms on the reference device with 500 nodes and 600 edges with filled arrowheads.

#### Scenario: Pan in Chrome
- **WHEN** the benchmark pans for 10 seconds
- **THEN** 95 percent of the frames take at most 16.7 ms
