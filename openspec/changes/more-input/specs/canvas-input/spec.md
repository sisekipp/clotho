# canvas-input Specification

## ADDED Requirements

### Requirement: Pan at the border
The canvas SHALL move the view while the user holds a dragged node, edge or selection rectangle within 40 view points of the border of the canvas or beyond it, unless the application switches this off.

#### Scenario: Node to a place outside of the view
- **WHEN** the user drags a node to the right border and holds the pointer still
- **THEN** the view moves on to the right and the node stays under the pointer

#### Scenario: Back from the border
- **WHEN** the user moves the pointer back to the middle or lets go
- **THEN** the view stops

#### Scenario: Escape at the border
- **WHEN** the user presses Escape while the view moves
- **THEN** the view stops and the node is back where it started

#### Scenario: Only panning
- **WHEN** the user drags empty space to the border
- **THEN** the view follows the pointer and does not move by itself

### Requirement: Move with the arrow keys
The canvas SHALL move the selected nodes with the arrow keys by 5 world units, by one step of the grid if nodes snap to it, and four times as far with Shift, and record everything while a key is held as one step of the history.

#### Scenario: Hold a key
- **WHEN** a node is selected and the user holds the right arrow until it has repeated ten times, and then triggers undo once
- **THEN** the node has moved to the right eleven times and is back where it started

#### Scenario: Grid
- **WHEN** nodes snap to a grid with a gap of 20 and the user presses the down arrow
- **THEN** the selected nodes move down by 20

#### Scenario: Nothing selected
- **WHEN** no node is selected and the user presses an arrow key
- **THEN** nothing changes and the application can use the key

#### Scenario: View only
- **WHEN** view-only mode is on and the user presses an arrow key
- **THEN** the graph stays unchanged

### Requirement: Change shortcuts
The canvas SHALL let the application replace or switch off the keys of each of its commands, and pass on all keys that it does not use.

#### Scenario: Another key for deleting
- **WHEN** the application sets X as the only key for deleting
- **THEN** X deletes the selection, and Backspace does not

#### Scenario: Switched off
- **WHEN** the application gives no key for selecting everything and the user presses Cmd/Ctrl+A
- **THEN** the selection stays

### Requirement: Wheel and middle button
The canvas SHALL zoom with the wheel, or pan with it if the application asks for that, and pan while the user drags with the middle button, also over nodes.

#### Scenario: Wheel for panning
- **WHEN** the application has chosen panning and the user turns the wheel, first alone and then with Cmd/Ctrl held
- **THEN** the view first moves and then zooms

#### Scenario: Middle button over a node
- **WHEN** the user drags with the middle button and begins over a node
- **THEN** the view moves and the node is neither moved nor selected

### Requirement: Touch
The canvas SHALL, in the browser, zoom and pan with two fingers and treat a finger that rests for half a second as a right click.

#### Scenario: Pinch
- **WHEN** the user spreads two fingers on the canvas
- **THEN** it zooms in around the point between them

#### Scenario: Second finger during a drag
- **WHEN** the user drags a node with one finger and puts down a second one
- **THEN** the node is back where it started, and the fingers move the view

#### Scenario: Long press
- **WHEN** the user holds a finger on a node for half a second without moving it
- **THEN** the application learns of a right click on this node
