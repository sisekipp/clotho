# canvas-controls Specification

## Purpose

Offers the most important functions of the view as buttons, for people without a wheel or trackpad and for those who do not know the gestures.

## Requirements

### Requirement: Zoom with buttons
The controls SHALL zoom in and out in steps around the center of the canvas, within the zoom limits.

#### Scenario: Zoom in
- **WHEN** the user presses "Zoom in"
- **THEN** the zoom level grows by one step and the point of the world in the center stays there

#### Scenario: At the limit
- **WHEN** the highest zoom level is reached and the user presses "Zoom in"
- **THEN** the view does not change, and the button shows that it has no effect

### Requirement: Fit everything
The controls SHALL be able to show the whole graph as large as possible.

#### Scenario: Graph out of view
- **WHEN** no node is visible and the user presses "Fit"
- **THEN** all nodes are visible

### Requirement: Lock editing
The controls SHALL switch between editing and view only, and show which of the two applies.

#### Scenario: Lock
- **WHEN** the user presses "Lock" and then drags a node
- **THEN** the node stays where it is and the button offers "Unlock"

### Requirement: Usable without seeing the signs
Every button SHALL have a name that assistive technology can read.

#### Scenario: Names
- **WHEN** a screen reader lists the buttons
- **THEN** it reads "Zoom in", "Zoom out", "Fit" and "Lock" or "Unlock"
