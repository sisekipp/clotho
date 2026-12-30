# saved-graph Specification

## Purpose

Lets an application keep a graph beyond the end of the program, and makes sure that what it loads is a valid graph.

## ADDED Requirements

### Requirement: Take out the whole graph
The core SHALL return nodes, handles, edges, their data, the view and a format number as one value, without changing the graph.

#### Scenario: There and back
- **WHEN** an application takes out a document, turns it into JSON and back, and loads it into a new editor
- **THEN** the new editor has the same nodes and edges with the same ids, positions, sizes, handles and data in the same order, and the same view

#### Scenario: Same text everywhere
- **WHEN** the desktop version and the browser version write the same graph
- **THEN** both texts are identical

#### Scenario: Data without a JSON form
- **WHEN** the application's data has no JSON form
- **THEN** the application can still take out and load documents

### Requirement: Ids survive
The core SHALL keep all ids on loading and never hand out an id again that was in use before the document was taken out.

#### Scenario: The newest node was removed
- **WHEN** the node with the highest id is removed, the graph is saved and loaded, and a node is added
- **THEN** the new node has an id that no node had before

#### Scenario: File written by hand
- **WHEN** a document does not say which id comes next
- **THEN** new elements get ids above all that are in the document

### Requirement: Only valid graphs
The core SHALL refuse a document that breaks a rule of the graph, name the element and the reason, and leave the current graph, selection, view and history unchanged.

#### Scenario: Dangling edge
- **WHEN** an edge leads to a node or a handle that is not in the document
- **THEN** loading fails with the id of the edge and the missing end

#### Scenario: Doubled id
- **WHEN** two nodes have the same id, or two edges have
- **THEN** loading fails with this id

#### Scenario: Id out of range
- **WHEN** an id is 0 or above 2^53 - 1
- **THEN** loading fails with this id

#### Scenario: Invalid measurements
- **WHEN** a size is negative or a handle lies outside of its side
- **THEN** loading fails with the id of the node and the reason

#### Scenario: Invalid view
- **WHEN** the zoom level is not above 0
- **THEN** loading fails and names the view

#### Scenario: Rule of the application
- **WHEN** the application loads with its own connection rule and the rule refuses an edge
- **THEN** loading fails with the id of the edge

#### Scenario: Not a document
- **WHEN** the text is not JSON, is cut off, or lacks a required field
- **THEN** reading fails with the position in the text

### Requirement: Fresh start after loading
The core SHALL have an empty selection and an empty history after loading, and keep the application's settings.

#### Scenario: Undo after loading
- **WHEN** a document was loaded and the user presses undo
- **THEN** nothing changes

#### Scenario: Zoom limits
- **WHEN** the zoom level of the document lies outside of the limits the application has set
- **THEN** the view gets the nearest allowed zoom level

### Requirement: Recognizable format
The core SHALL write a format number into every document and refuse documents with a higher number than it knows.

#### Scenario: File from a newer version
- **WHEN** a text has a higher format number and fields that this version does not know
- **THEN** reading fails with the reason that the format is newer, and names its number

#### Scenario: Additional fields
- **WHEN** a text of a known format has additional fields
- **THEN** they are skipped

### Requirement: Large documents
The core SHALL load a document with 10,000 nodes and 12,000 edges in at most 100 ms on the reference device, and 500 nodes and 600 edges including reading the text in at most 16.7 ms in Chrome.

#### Scenario: Open a large graph
- **WHEN** the benchmark loads 10,000 nodes and 12,000 edges
- **THEN** the slowest of 50 rounds takes at most 100 ms
