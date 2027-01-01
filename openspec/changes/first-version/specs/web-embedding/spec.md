# web-embedding Specification

## ADDED Requirements

### Requirement: Reusable browser part
Clotho SHALL provide the browser code that a canvas needs in addition to Blood's host, without parts that belong only to the example.

#### Scenario: Another program
- **WHEN** the first example of the README is built for the browser with the files and steps of the guide
- **THEN** nodes can be dragged, connected, selected with Shift, deleted and renamed, and the wheel zooms

#### Scenario: Own shortcut
- **WHEN** a program passes an additional shortcut to the browser part
- **THEN** the program receives this key, and all other shortcuts of the browser keep working

### Requirement: Browser without WebGPU
The browser version SHALL be usable in a browser without WebGPU.

#### Scenario: No WebGPU
- **WHEN** the example is opened in a browser without WebGPU
- **THEN** nodes, edges, texts and buttons are visible, and a node can be dragged
