# app-integration Specification

## Purpose

Describes what an application contributes and learns when it embeds the canvas, so that it can use its own nodes, rules and interfaces.

## Requirements

### Requirement: Custom node content
Clotho SHALL let the application draw the content of every node and give it the node's data, the zoom level and whether the node is selected.

#### Scenario: Different kinds of nodes
- **WHEN** an application draws a text field or a button depending on the node's data
- **THEN** both kinds appear side by side and work

#### Scenario: Content at another zoom level
- **WHEN** the application gives its measurements through the conversion it is handed and the zoom level is 2
- **THEN** the content is twice as large and the text is sharp

### Requirement: Custom messages
Clotho SHALL let the application send its own messages from the content of a node, independent of the canvas's messages.

#### Scenario: A button reports its node
- **WHEN** the user presses the button in node A
- **THEN** the application receives its own message with the id of A

### Requirement: Embedding in a window
Clotho SHALL work in any area of the window and neither draw nor catch anything outside of it.

#### Scenario: Sidebar on the left
- **WHEN** there is a sidebar 200 view points wide to the left of the canvas and the user zooms over a node
- **THEN** the spot under the pointer stays in place and the sidebar stays uncovered and usable

#### Scenario: Two canvases side by side
- **WHEN** an application shows two canvases and the user drags a node in one of them
- **THEN** the other one does not change

### Requirement: Decide on connections
Clotho SHALL ask the application before creating an otherwise valid edge whether it is allowed, and take the data of the new edge from it.

#### Scenario: Types do not match
- **WHEN** the application refuses a connection from a number to a text
- **THEN** the preview shows this during the drag and no edge is created on letting go

#### Scenario: Data of the edge
- **WHEN** the application accepts a connection and hands over data for it
- **THEN** the new edge carries this data

### Requirement: Report changes
Clotho SHALL tell the application after every input whether the graph, only the selection, only the view or nothing has changed.

#### Scenario: Save after a change
- **WHEN** the user drags a node and lets go
- **THEN** Clotho reports a finished change to the graph exactly once, on letting go

#### Scenario: Only zoomed
- **WHEN** the user zooms
- **THEN** Clotho reports a change of the view and none of the graph

### Requirement: Adjust colors
Clotho SHALL derive the colors for background, edges, handles, selection and preview from the light or dark theme of `ui` and let the application replace them.

#### Scenario: Light theme
- **WHEN** the application uses the light theme
- **THEN** edges, handles and selection can be made out on it

### Requirement: Load into a canvas
Clotho SHALL let the application replace the graph of a canvas at any time, and end the current gesture with it.

#### Scenario: Load during a drag
- **WHEN** the application loads a document while the user drags a node, and the document has a node with the same id
- **THEN** the loaded node stays in its place, also when the user moves on and lets go

#### Scenario: Refused document
- **WHEN** the application loads a document that is refused while the user drags a node
- **THEN** the drag goes on
