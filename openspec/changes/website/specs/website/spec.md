# website Specification

## ADDED Requirements

### Requirement: Live editor
The start page SHALL contain an editor made with Clotho that visitors can use without installing anything.

#### Scenario: Change the page
- **WHEN** a visitor picks another color in the first graph
- **THEN** the thread on the page takes this color

#### Scenario: Cut an edge
- **WHEN** a visitor deletes the edge to the node "This page", and then undoes it
- **THEN** the page loses its thread, and gets it back

#### Scenario: Program cannot start
- **WHEN** the browser cannot load the program
- **THEN** a picture shows in its place, and all texts and links still work

### Requirement: Page stays usable
The live editor SHALL NOT keep visitors from scrolling or force motion on them.

#### Scenario: Wheel
- **WHEN** somebody turns the wheel over the editor without holding a key
- **THEN** the page scrolls

#### Scenario: Finger
- **WHEN** somebody swipes over the editor on a phone without having tapped it
- **THEN** the page scrolls

#### Scenario: Reduced motion
- **WHEN** the system asks for reduced motion
- **THEN** the thread stands still and nodes take their new places at once

### Requirement: Documentation that stays correct
The documentation SHALL be built from Markdown files in the repository, and mistakes in links and code SHALL be found before publishing.

#### Scenario: Wrong link
- **WHEN** a page links to a heading or file that does not exist
- **THEN** the build fails and names the link

#### Scenario: Code that is not compiled
- **WHEN** a Blood sample in the documentation does not stand in an example
- **THEN** the tests fail
