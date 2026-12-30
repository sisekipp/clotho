# Proposal

## Why

A graph is lost when the program ends. An application that wants to keep it has to write down every node and edge itself, and cannot restore them: the editor hands out new ids, so everything that refers to an id breaks. A file from outside must also not be able to put the editor into a state that it otherwise rules out.

## What Changes

- **Take out:** the core hands out the whole graph as one plain value, a document: nodes with their handles and data, edges, view and a format number.
- **Text form:** a document turns into JSON and back. Applications whose data has a JSON form need no code for it. Others can store the document in their own way.
- **Put in:** the core checks a document completely and then replaces the graph. A bad document is refused with the place and the reason, and the graph stays as it was.
- **Example:** `examples/flow` gets "Save" and "Open": with file dialogs on the Mac, and as download and upload in the browser. Files from one open in the other.

Not part of this change:

- where documents are kept. File, database or server are up to the application, the library itself opens no files.
- saving by itself, a marker for unsaved changes, and asking before they are lost
- the selection and the undo history in the document. Loading cannot be undone.
- copy and paste, loading a graph into an existing one, and formats of other programs such as React Flow
- converting old versions of the application's own data. The application can change a document before it loads it.
- a file dialog on Linux, which Blood does not have yet

## Capabilities

### New Capabilities

- `saved-graph`: What a document holds, how it becomes text, and what loading checks and guarantees.

### Modified Capabilities

- `app-integration`: Loading into a canvas also ends what the pointer was doing.

## Impact

- **Code:** a new file in `pkg/clotho_core`, JSON forms for its public graph types, and `Flow.load` in `pkg/clotho`. Existing functions stay as they are.
- **Example:** its edges now carry an empty struct instead of `()`, because Blood has no JSON form for `()` as a type argument. The desktop version additionally depends on Blood's `ui.desktop`.
- **Compatibility:** from now on, the names of public fields of nodes, edges and handles are part of a file format. Changing one needs a new format number.
