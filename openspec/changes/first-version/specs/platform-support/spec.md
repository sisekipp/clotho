# platform-support Specification

## ADDED Requirements

### Requirement: Automatic tests
Every pull request SHALL run all tests, the browser version and an installation in an empty project, and show the result on the pull request.

#### Scenario: Broken behavior
- **WHEN** a pull request breaks dragging in the browser version
- **THEN** the automatic tests fail before it is merged

### Requirement: Known platforms
The documentation SHALL state for macOS, Linux, Windows, Chrome, Safari and Firefox whether Clotho was used there, only started, or not tested, and what is missing.

#### Scenario: Not tested
- **WHEN** nobody has used Clotho on a platform
- **THEN** the table does not say that it works there

### Requirement: Linux window
The example SHALL open as a window on Linux and react to mouse and keyboard.

#### Scenario: Drag a node
- **WHEN** a node is dragged with the mouse in the window under X11
- **THEN** the node and its edges follow
