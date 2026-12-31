# screen-reader Specification

## ADDED Requirements

### Requirement: Names
The canvas SHALL give every node and edge that can have the focus a name and tell whether it is selected.

#### Scenario: Name from the application
- **WHEN** the application calls two connected nodes "Number" and "Sum"
- **THEN** assistive technology finds "Number", "Sum" and, with the focus on one of them, "Edge from Number to Sum"

#### Scenario: No name given
- **WHEN** the application names nothing
- **THEN** a node is called "Node" with its number

#### Scenario: Selected
- **WHEN** the user selects a node
- **THEN** assistive technology reports it as selected, and no other one

### Requirement: Announce changes
The canvas SHALL give the application a text after the user moves nodes with the keyboard, deletes, undoes or redoes.

#### Scenario: Move
- **WHEN** the user moves the selected node with an arrow key
- **THEN** the application can take a text once that names the new place

#### Scenario: Pointer
- **WHEN** the user drags a node with the pointer
- **THEN** there is no text

#### Scenario: Not taken
- **WHEN** the application takes no texts and the user makes many changes
- **THEN** only the last text is kept
