# Tasks

## 1. Document

- [x] 1.1 `Document`, `Editor.save` and JSON forms of the graph types; done when `blood test clotho_core` passes with a test that compares a small document with a fixed text, and one that turns it into JSON and back
- [x] 1.2 `read_document` with the format number; done when the tests for "Recognizable format" and "Not a document" pass

## 2. Loading

- [x] 2.1 `Editor.load` and `load_if`; done when every scenario of "Ids survive", "Only valid graphs" and "Fresh start after loading" has a passing test
- [x] 2.2 Damaged documents: change, remove or double single values in 200 randomly generated documents; done when a test shows that each is either refused without a change or gives a graph that passes all checks
- [x] 2.3 `Flow.load`; done when both scenarios of "Load into a canvas" have a passing test
- [x] 2.4 Extend the benchmark; done when `blood run --release core_example_cli -- bench` stays within 100 ms for loading 10,000 nodes and 12,000 edges on the reference device, and the values are in `docs/canvas.md`

## 3. Example

- [x] 3.1 "Save" and "Open" in the sidebar with a message for errors, shared by both versions; done when a test saves, changes and opens the graph through these messages
- [ ] 3.2 File dialogs on the desktop; done when a file was saved and opened again on the Mac, a cancelled dialog changes nothing, and dragging works afterwards
- [x] 3.3 Download and file picker in the browser; done when a browser script saves and opens a file, and 500 nodes and 600 edges open in at most 16.7 ms in Chrome on the reference device
- [ ] 3.4 Exchange files; done when a file from the browser opens on the desktop and the other way round

## 4. Completion

- [x] 4.1 Extend `replay.mjs` with saving and loading; done when the native and the WebAssembly build report the same end state
- [x] 4.2 Describe saving, loading and changing old files in the README; done when the code shown compiles unchanged

## Workflow follow-up

- After acceptance, archive this change.
