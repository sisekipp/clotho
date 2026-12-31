# Design

## Context

Motivation and scope are in [proposal.md](proposal.md). Blood has [no central registry](https://github.com/anomalyco/blood/blob/v0.0.28/docs/guide/packages.md): a package is a Git repository with a tag, and `--path` names a folder in it.

**Tested on December 31, 2026, on Linux:**

- A new project outside of this repository added `ui`, `clotho` and `clotho_core` from GitHub by commit. The code of `examples/hello` compiled in it.
- Without `ui` as a dependency of its own, `blood pkg add` refuses `clotho` and prints the permission that is missing.
- With Blood 0.0.28, a copy of this repository compiles without a change, all 196 tests pass, among them the one that compares the end state of the replay, and the browser version builds.
- `examples/flow` opens as a window with X11 and a software renderer, built with Blood 0.0.28, Clang 19 and wgpu-native 29. Text, edges, minimap and buttons are there. It was only looked at, not used. wgpu-native had to be in the system folders. The [other way that `ui` describes](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/ui/README.md) was refused, because the header lies outside of the package.

**Found during the update to 0.0.28:**

- Without WebGPU, Blood's host [draws with Canvas 2D](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/ui/web/js/render.js) by itself. This plan first said that the page would stay empty. All checks in Chromium on Linux so far ran this way, because there is no graphics card. WebGPU was only seen on the Mac.
- WebGPU in software does not help: in Chromium on Linux, its picture stays empty, with Blood 0.0.26 as well as with 0.0.28.
- After a click, pressing Escape no longer shows the focus ring around the canvas. With Tab it appears as before.

**Only read:**

- WebGPU, with which the browser version draws, is [on by default](https://web.dev/blog/webgpu-supported-major-browsers) in Safari from version 26 and in Firefox on Windows and on Macs with Apple chips. Firefox on Linux [has it only in Nightly](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status).
- Blood calls [Windows experimental](https://github.com/anomalyco/blood/blob/v0.0.28/docs/windows-bootstrap.md), and says that desktop programs passed there on an earlier compiler.

## Goals / Non-Goals

**Goals:**

- Somebody who has never seen this repository gets to a running editor with the guide alone.
- A change that breaks something is noticed before it is merged.

**Non-Goals:**

- The same frame rate everywhere. It is measured on the Mac, elsewhere only the behavior is checked.

## Decisions

### 1. Two packages, one tag

```sh
blood pkg add ui --allow-ffi --allow-callback blood_ui_live_relayout_cb
blood pkg add github:sisekipp/clotho@v0.1.0 --path pkg/clotho
blood pkg add github:sisekipp/clotho@v0.1.0 --path pkg/clotho_core
```

A program names types of both packages and therefore needs both. They always have the same version. Who needs only the graph takes only `clotho_core`.

Alternative: *one package with everything.* One line less, but then the graph could not be used without the permission for native code that `ui` asks for.

### 2. One version of Clotho belongs to one version of Blood

`ui` comes from the release of the compiler that a project uses, not from the one that Clotho was tested with. So each version of Clotho names the Blood version it was tested with, in the changelog and in the README. Other versions may work, and nothing prevents trying them.

The update to 0.0.28 comes first and as a pull request of its own. Normally it would be a change of its own as well. It is part of this one because it needs no decision: nothing had to be adapted. The files of Blood's browser host changed between the two versions, so the browser version has to be tried again.

### 3. The browser part becomes a file to copy

`app.js` adds what Blood's host leaves out, such as modifier keys, touch and shortcuts. About a third of it belongs to the example: files, measuring, and the text size of its fields. The rest moves to `pkg/clotho/web/clotho.js`, next to `bands.js`. It takes an element and options, such as additional shortcuts and the proportions of text fields, and the example uses it like everybody else.

Blood has no way to deliver JavaScript with a package. The script `web.sh` therefore fetches Clotho's files and those of Blood's host, for exactly the versions in use. `web.sh new` also writes the 150 lines of Blood with which a page calls the program. They are the same for every program except for its name, and Blood cannot export them from a library. Desktop and browser are built from the same package.

Alternative: *point to the example.* Then everybody copies 300 lines, has to find out which of them matter, and misses later fixes.

### 4. Automatic tests on GitHub

| Job | Runs on | What |
|---|---|---|
| Tests | Linux, every pull request | All tests, `openspec validate`, and the code in README and guide compiles |
| Browser | Linux, every pull request | Build, replay, and use with mouse and keyboard in Chromium |
| Install | Linux, every pull request | An empty project adds both packages from the commit under test, and compiles |
| Window | Linux, every pull request | The example opens with a software renderer, and the picture is not empty |
| Other platforms | macOS and Windows, by hand and before a version | Tests, a window on both, the browser version in Safari and Firefox |

Blood offers a [ready-made step](https://github.com/anomalyco/blood/blob/v0.0.28/docs/releasing.md) that installs the pinned compiler. The jobs only read the repository and have no secrets.

The scripts are in `tests/`, so that everybody can run them on their own machine. What the browser tests check, they read from the graph in the program and not from pictures. Only one test compares pictures, to notice when nothing is drawn.

Code samples stand line by line in an example, and `tests/snippets.mjs` compares them. The browser tests found the first mistake at once: the toolbar of a node was a control without a name. It is called "Tools for Sum" now.

What runs there was open at first, and turned out like this:

- **Firefox, Chromium and WebKit** pass on Linux, macOS and Windows.
- **Safari** can be used through its driver and passes, but on GitHub's machines it shows no page at all, not even a heading or a plain canvas. So the picture has to be seen on a real Mac.
- **Windows** opens a window, and nodes can be dragged. `examples/flow` does not build there: Blood 0.0.28 refuses the C code of its own package `ui.desktop`, for file dialogs, because of assembly keywords. The first example takes its place.

Pinching on a trackpad did nothing in Safari, which has events of its own for it. `clotho.js` handles them now. That was tested with imitated events, because no driver can pinch.

### 5. "Works" means tried

The README gets a table with one row per platform: *works* if somebody used the example there, *starts* if only a window with the right picture was seen, and *not tested*. What is missing on a platform is stated next to it, such as the screen reader on Linux. A platform that turns out not to work does not hold up the version, as long as macOS and Chrome work.

Without WebGPU, the example has to be usable too, only slower. Firefox on Linux is such a browser.

### 6. A version is published only on request

Tags cannot be taken back once projects use them. After all tasks are done, the version is prepared as a pull request with changelog and version numbers. The tag follows after its merge.

## Risks / Trade-offs

- [Blood publishes a new version every few days and breaks things] → An update is a small change of its own with a new version of Clotho. The tests show at once what broke.
- [Frame times on the Mac are not measured for edges, input, groups and keyboard] → They are measured before the version, and the limits are in `docs/canvas.md`.
- [Tests in a browser fail now and then] → They wait for states, not for times. A test that fails sometimes is repaired and not repeated until it passes.

## Migration Plan

The example uses the new place of the browser files. Programs outside of this repository do not exist yet.

## Open Questions

None that hold up the start.
