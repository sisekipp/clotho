# Proposal

## Why

Clotho has the parts that a node editor needs, but nobody can rely on it yet: there is no version to install, the tests run only when somebody remembers them, and only macOS and Chrome have been tried by hand.

## What Changes

- **Install:** a version 0.1.0 that a project adds with `blood pkg add`, and a changelog that says what breaks.
- **Current compiler:** from Blood 0.0.26 to 0.0.28. A package has to follow the compiler that its users have.
- **Browser part to reuse:** what a web page needs for Clotho moves from the example into the package, without what belongs only to the example.
- **Automatic tests:** every pull request runs the tests, builds the browser version and compiles a project that installs Clotho.
- **Guide:** from an empty folder to an editor of one's own, on the desktop and in the browser.
- **More platforms:** Safari, Firefox, Linux and Windows are tried, and a table says what works where.

Not part of this change:

- a promise that the API stays the same. Before 1.0, a new version may break programs, and the changelog says how
- an npm package. A program for the browser is written in Blood, so it gets Clotho from Blood's package manager
- phones and terminals
- nodes that grow with their content

## Capabilities

### New Capabilities

- `package-install`: Add Clotho to a project and update it.
- `web-embedding`: Put a program with Clotho into a web page.
- `platform-support`: Where Clotho works, and how that is checked.

### Modified Capabilities

None.

## Impact

- **API:** unchanged. The files for the browser get a new place.
- **Repository:** new are `.github/workflows`, `CHANGELOG.md`, `docs/guide.md` and `pkg/clotho/web`.
- **Users of Blood 0.0.26:** have to update their compiler.
- **Dependencies:** no new ones in the package. The tests use Playwright and wgpu-native.
