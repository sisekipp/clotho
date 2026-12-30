# canvas-input Specification

## MODIFIED Requirements

### Requirement: Keyboard shortcuts
The canvas SHALL, while it has keyboard focus, delete the selection on Delete and Backspace, undo on Cmd/Ctrl+Z, redo on Cmd/Ctrl+Shift+Z, select everything on Cmd/Ctrl+A, and copy, cut and paste on Cmd/Ctrl+C, X and V.

#### Scenario: Delete and bring back
- **WHEN** the user clicks a node, presses Backspace and then Cmd/Ctrl+Z
- **THEN** the node is back with its edges

#### Scenario: Text field in a node
- **WHEN** the user presses Backspace in a text field inside a node
- **THEN** only the text changes and no node is deleted

#### Scenario: Copy text in a node
- **WHEN** the user copies and pastes in a text field inside a node
- **THEN** only the text is copied and pasted, and no node is added

#### Scenario: Copy in view-only mode
- **WHEN** view-only mode is on and the user copies, cuts or pastes
- **THEN** copying works and the graph stays unchanged

#### Scenario: Paste during a drag
- **WHEN** the user pastes or cuts while dragging a node
- **THEN** nothing happens
