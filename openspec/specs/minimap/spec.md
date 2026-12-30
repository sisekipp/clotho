# minimap Specification

## Purpose

Shows the whole graph small, so that people see where they are in it and get to another place quickly.

## Requirements

### Requirement: Overview of the graph
The minimap SHALL show every node of the graph at its place and in proportion, and mark selected nodes.

#### Scenario: Large graph
- **WHEN** the graph has 500 nodes and only 20 of them are visible on the canvas
- **THEN** the minimap shows all 500

#### Scenario: Node being dragged
- **WHEN** the user drags a node on the canvas
- **THEN** the minimap shows the node where it is at that moment

#### Scenario: Empty graph
- **WHEN** the graph has no nodes
- **THEN** the minimap shows only the visible part

### Requirement: Show the visible part
The minimap SHALL show which part of the world the canvas shows, also when that part lies outside of all nodes.

#### Scenario: Panned away from the graph
- **WHEN** the user has panned so far that no node is visible
- **THEN** the minimap shows both the nodes and the visible part

### Requirement: Move the view
The minimap SHALL move the view when the user presses or drags in it, and not change the graph or the selection.

#### Scenario: Press at another place
- **WHEN** the user presses in the minimap outside of the visible part
- **THEN** that place of the world moves to the center of the canvas

#### Scenario: Drag the visible part
- **WHEN** the user drags the visible part in the minimap
- **THEN** the grabbed point stays under the pointer, also when the pointer leaves the minimap

#### Scenario: View only
- **WHEN** the canvas is view only
- **THEN** the minimap still moves the view

#### Scenario: Wheel over the minimap
- **WHEN** the user turns the wheel over the minimap
- **THEN** the canvas zooms around its center

### Requirement: Do not disturb the canvas
The minimap SHALL catch only input in its own area.

#### Scenario: Node below the minimap
- **WHEN** a node lies below the minimap and the user presses in the minimap
- **THEN** the node is neither selected nor moved

#### Scenario: Next to the minimap
- **WHEN** the user drags empty space directly next to the minimap
- **THEN** the view pans as it does without a minimap
