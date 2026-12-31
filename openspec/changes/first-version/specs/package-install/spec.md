# package-install Specification

## ADDED Requirements

### Requirement: Install from the repository
A project outside of this repository SHALL be able to add Clotho by version with Blood's package manager, and compile without copying Clotho's source code.

#### Scenario: Empty project
- **WHEN** somebody runs the commands of the guide in a new project and pastes the first example
- **THEN** the project compiles with the Blood version that the guide names

#### Scenario: Only the graph
- **WHEN** a project adds only `clotho_core`
- **THEN** it compiles without `ui` and without permission for native code

### Requirement: Versions
Every published version SHALL have the same number in both packages, the tag and the changelog, and name the Blood version it was tested with.

#### Scenario: Breaking change
- **WHEN** a version changes a name or a behavior that programs rely on
- **THEN** the changelog says what to change in a program

### Requirement: Guide
The repository SHALL contain a guide that leads from an empty folder to an editor with nodes of one's own, on the desktop and in the browser.

#### Scenario: Code in the guide
- **WHEN** a pull request changes the API so that code in the guide or the README no longer compiles
- **THEN** the automatic tests fail
