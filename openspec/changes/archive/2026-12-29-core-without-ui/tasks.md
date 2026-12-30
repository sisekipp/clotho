# Tasks

## 1. Package and graph

- [x] 1.1 Create `pkg/clotho_core` without dependencies or capabilities, and `examples/core` as a second package; done when `blood check` passes and the example creates an `Editor` with its own data
- [x] 1.2 Add nodes with handles, read and move them, and change their size and data; done when the tests for "Nodes with their own data" and "Permanent ids" pass
- [x] 1.3 Check and create connections, with the application's rule and a check ahead; done when every reason for refusal has a passing test
- [x] 1.4 Remove nodes, edges and handles in a single pass; done when the tests for "No dangling edges" and "Fixed order" pass
- [x] 1.5 Describe the graph's public functions in the source code; done when every `pub` declaration has a comment

## 2. History

- [x] 2.1 Record the inverse of every change from group 1, and add undo and redo; done when tests compare the state before and after for every kind of change
- [x] 2.2 Group, commit and cancel; done when the tests for "Changes that belong together" and "Cancel an open step" pass and a drag with 200 intermediate moves leaves only one entry per node
- [x] 2.3 Adjustable limit of the history; done when tests with 0, 1 and 200 steps pass
- [x] 2.4 Random test with a fixed seed that performs 10,000 mixed changes including undo and redo; done when after every step no edge dangles, the lists are sorted, and undoing everything leads back to the start

## 3. Selection

- [x] 3.1 Replace, extend, toggle and clear, and select by rectangle; done when the tests for "Select nodes and edges" and "Select by rectangle" pass
- [x] 3.2 Delete the selection and clean it up on every removal, including through undo; done when the tests for "Delete the selection" and "The selection stays valid" pass and the random test checks the selection too

## 4. Viewport

- [x] 4.1 Take over conversion, panning and zooming with adjustable limits from the prototype; done when every scenario of the first three requirements of `viewport` has a passing test
- [x] 4.2 Fitting, and finding visible nodes; done when tests with negative coordinates, an empty graph and an area that is too small pass

## 5. Working together

- [x] 5.1 Turn `examples/core` into a runnable example and show it in the README; done when the command from the README prints the output shown there
- [x] 5.2 Run the same sequence of changes natively and as WebAssembly; done when both report the same end state
- [x] 5.3 Measure the times from `graph-model` and `selection` with 10,000 nodes and 12,000 edges on the reference device; done when the values are in `docs/core.md` and compared with the limits

## Workflow follow-up

- Archive the change after acceptance.
- Then plan the change for the canvas on desktop and web.
