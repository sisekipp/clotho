# copy-paste Specification

## Purpose

Lets people and applications repeat a part of a graph without building it again by hand.

## ADDED Requirements

### Requirement: Copy the selection
The core SHALL return the selected nodes and all edges between them as a document, without changing the graph.

#### Scenario: Edge between two selected nodes
- **WHEN** A and B are selected and connected, but the edge is not selected
- **THEN** the copy has A, B and the edge

#### Scenario: Edge leading out
- **WHEN** A is selected and connected to B, which is not
- **THEN** the copy has only A

#### Scenario: No node selected
- **WHEN** the user copies while no node is selected
- **THEN** an earlier copy is kept

### Requirement: Paste as new elements
The core SHALL add the nodes and edges of a document with new ids, moved by a given distance, select exactly the new nodes and edges, and record this as one step of the history.

#### Scenario: Paste a connected group
- **WHEN** the user copies two connected nodes and pastes them
- **THEN** there are two new nodes with the same sizes, handles and data, connected with each other like the originals and not with them

#### Scenario: Undo
- **WHEN** the user triggers undo once after pasting
- **THEN** all pasted nodes and edges are gone

#### Scenario: The original is gone
- **WHEN** the user copies a node, deletes it and pastes
- **THEN** the node is back as a new one with its own id

#### Scenario: Document from elsewhere
- **WHEN** an application pastes a document that breaks a rule of the graph, or whose edge its own rule refuses
- **THEN** pasting fails with the element and the reason, and nothing changes

### Requirement: Find the new nodes
The core SHALL return the ids of the pasted nodes in the order of the document.

#### Scenario: Data that refers to nodes
- **WHEN** the data of a copied node names another copied node
- **THEN** the application can tell from the returned ids which new node takes its place

### Requirement: Pasted nodes are visible
The canvas SHALL shift each further paste of the same copy by one more step to the right and down, and center it in the view if nothing of it would be visible.

#### Scenario: Paste twice
- **WHEN** the user pastes the same copy twice
- **THEN** original, first and second copy all lie in different places

#### Scenario: Panned away
- **WHEN** the user copies a node, pans until it is out of view, and pastes
- **THEN** the new node is in the middle of the canvas

### Requirement: Cut
The canvas SHALL on cutting copy the selection and then delete it as one step of the history.

#### Scenario: Cut and undo
- **WHEN** the user cuts two nodes and triggers undo once
- **THEN** both are back with their edges, and pasting still works
