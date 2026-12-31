# Tasks

## 1. Keyboard

- [x] 1.1 Try to move the focus to a node outside of the view; done when a test shows it, or the design describes the other way
- [x] 1.2 A stop for every visible node and group, instead of the panes; done when the tests for "Reach nodes" and all earlier ones pass
- [x] 1.3 Edges and labels; done when the tests for "Reach edges" pass
- [x] 1.4 Selecting, Escape and deleting; done when the tests for "Select with the keyboard" pass
- [x] 1.5 Going in a direction, and the view that follows; done when the tests for "Go to the next node" and "Keep the focus in view" pass

## 2. Screen reader

- [x] 2.1 Names, `name_nodes` and `words`; done when the tests for "Names" and "Name the canvas and the minimap" pass
- [x] 2.2 Announcements; done when the tests for "Announce changes" pass

## 3. Completion

- [ ] 3.1 Names and announcements in `examples/flow`; done when the graph was read and changed by hand without a pointer, with VoiceOver on the Mac and in Chrome
- [x] 3.2 Extend `replay.mjs` with the new keys; done when the native and the WebAssembly build report the same end state
- [ ] 3.3 Measure frame times with 500 nodes, with and without stops; done when the values are in `docs/canvas.md` and Chrome on the Mac keeps to 16.7 ms in the 95th percentile
- [x] 3.4 Describe it in the README; done when the code shown compiles unchanged

## Workflow follow-up

- After acceptance, archive this change.
