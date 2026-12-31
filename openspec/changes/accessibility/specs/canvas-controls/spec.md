# canvas-controls Specification

## ADDED Requirements

### Requirement: Name the canvas and the minimap
The canvas and the minimap SHALL have names that assistive technology can read, and the application SHALL be able to replace these and all other texts of the library.

#### Scenario: Standard names
- **WHEN** the application changes nothing
- **THEN** no control of the library is without a name

#### Scenario: Another language
- **WHEN** the application replaces the texts with German ones
- **THEN** the names of the canvas, the minimap, the buttons and the edges are German, and so are the announcements
