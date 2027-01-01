# Tasks

## 1. Current compiler

- [x] 1.1 Update to Blood 0.0.28 with the matching files of the browser host, as a pull request of its own; done when all tests pass, the replay reports the same end state in both builds, and the browser scripts pass

## 2. Automatic tests

- [x] 2.1 Jobs "Tests" and "Install"; done when both are green on a pull request, and a deliberately broken snippet turns them red
- [x] 2.2 Job "Browser" with the scripts that were run by hand so far; done when it is green, and a deliberately broken drag turns it red
- [x] 2.3 Job "Window"; done when it is green and keeps the picture of the window

## 3. Package

- [x] 3.1 Move the browser part to `pkg/clotho/web`; done when the example and `examples/hello` work in Chromium with it
- [x] 3.2 Drawing without WebGPU; done when a node was dragged in Chromium and in Firefox on Linux, and the picture shows it
- [ ] 3.3 Version numbers and changelog; done when both packages have version 0.1.0
- [ ] 3.4 Guide; done when its steps, followed literally in an empty container, lead to an editor in a window and in the browser

## 4. Platforms

- [x] 4.1 Find out what Safari, Firefox and Windows can do on GitHub's machines; done when the design says what runs there
- [x] 4.2 Linux window with mouse and keyboard, under X11; done when the scenario "Drag a node" passes
- [x] 4.3 Safari and Firefox; done when the example was used there, or the table names what stopped it. The picture in Safari follows with 5.1
- [x] 4.4 Windows; done when the example was opened there, or the table names what stopped it
- [x] 4.5 Table of platforms; done when it is in the README and every entry names how it was checked

## 5. Completion

- [ ] 5.1 Measure frame times on the Mac for what was added since the last measurement, and look at the picture drawn with WebGPU by Blood 0.0.28; done when the values are in `docs/canvas.md`
- [ ] 5.2 Pull request for the version; done when it is merged
- [ ] 5.3 Tag `v0.1.0`; done when the commands of the guide work with it in an empty project

## Workflow follow-up

- After acceptance, archive this change.
