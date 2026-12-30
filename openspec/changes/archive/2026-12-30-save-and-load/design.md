# Design

## Context

Motivation and scope are in [proposal.md](proposal.md). In React Flow, [`toObject`](https://reactflow.dev/api-reference/types/react-flow-instance) returns nodes, edges and view as one object, and the [example for saving](https://v9.reactflow.dev/examples/save-and-restore/) puts it into the browser's storage and sets the parts again on loading. Clotho follows this, but checks what it loads.

The [editor](../../../../pkg/clotho_core/editor.blood) keeps its lists private, so that ids stay unique and no edge dangles. Loading therefore has to be part of the core.

## Goals / Non-Goals

**Goals:**

- Saving and loading take one line each if the application's data has a JSON form.
- After loading, everything holds that holds after editing by hand.
- The same file on the desktop and in the browser.

**Non-Goals:**

- The smallest or fastest possible file.
- Repairing damaged files.

## Decisions

### 1. A document is a plain value

```blood
@derive(std.Json)
pub struct Document<N, E> {
    pub format: u32
    pub next_id: u64 = 0
    pub view: SavedView   // x, y, zoom
    pub nodes: Vec<Node<N>>
    pub edges: Vec<Edge<E>>
}

let text = std.json.encode(s.flow.editor.save())
s.flow.load(clotho_core.read_document<Kind, Plain>(text)?)?
```

It uses the existing public types `Node`, `Edge`, `Handle` and `Port`, so there is no second set of types to learn and to convert. Everything in it is public: an application can fill in new data or change handles of an old file before it loads it.

Taking out copies the graph, so `save` needs `N` and `E` to be copyable with `clone`. The document itself puts no condition on them: only turning it into JSON does. An application with data that has no JSON form can go through the lists itself.

### 2. JSON through Blood's own derive

[`std.Json`](https://github.com/anomalyco/blood/blob/5e39bf1df33b6f948a10ad29dc8060682bf0233d/std/json.blood) writes generic structs, and the format is easy to read, compare and create with other programs. A node looks like this:

```json
{"id":1,"at":{"x":60.0,"y":120.0},"size":{"w":200.0,"h":72.0},"handles":[{"id":110,"kind":"Source","side":"Right","along":0.5}],"data":{"Number":{"text":"2"}}}
```

Ids are written as bare numbers (`transparent`). This also gives applications a JSON form for their own data that holds a `NodeId`. Such an id can name a node that does not exist, which every function already handles.

Alternative: a binary format such as Blood's `msgpack`. Smaller, but nobody can read it, and 500 nodes and 600 edges are, estimated from this line, about 130 KB as JSON.

### 3. `read_document` looks at the format number first

A file from a newer version may have other fields, and a message about a missing field would mislead. The function therefore reads `format` alone, reports `NewerFormat` if it is above the known one, and only then reads the rest. `load` checks it again for documents that came another way and reports `Newer`. The first format has the number 1.

Unknown fields are skipped, as is the default of `std.Json`. So an application may add its own fields next to those of Clotho.

### 4. Loading replaces the content of an existing editor

`load` keeps what the application has set: zoom limits, whether a node may connect to itself, and the undo limit. It replaces nodes, edges and view, and empties selection and history. `load_if` additionally asks the application's rule for every edge, like `connect_if`.

First everything is checked, then exchanged. So a refused document changes nothing. The checks are the ones that adding and connecting already use, and the error names the node or edge: `Node { id, why: BadNode }`, `Edge { id, why: Rejected }`, `SameId`, `Id`, `View`, `Newer`. `load` has a single error type, because Blood's `catch` can bind an error as a whole only then.

- **Order:** the core finds elements by binary search over sorted ids. `load` sorts the lists, so a file written by another program may have any order.
- **Zoom outside the limits** is set to the nearest limit, because limits are a setting of the application and not an error of the file.
- **Doubled edges** must not be searched for in pairs: with 12,000 edges that would be 72 million comparisons. A set of the connected handles does it in one pass.

Alternative: the application rebuilds the graph with `add_node` and `connect`. That hands out new ids, and ids that the application keeps elsewhere, for example in a database, would be wrong.

### 5. Ids stay the same and are never handed out again

`next_id` is in the document, so that the id of a removed node does not come back after loading. If it is missing or too small, for example in a file written by hand, the core continues after the highest id in use.

Ids range from 1 to 2^53 - 1. JavaScript [cannot represent larger integers exactly](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER), and a file with the highest possible number would leave no room for the next id. An editor that counts up from 1 never reaches this.

### 6. The canvas has its own `load`

A drag that is under way holds ids. After loading, the same id can belong to another node. `Flow.load` therefore drops the gesture along with loading the graph. If the document is refused, the gesture goes on.

### 7. The example keeps files out of the shared part

The shared handler turns text into a graph and back and shows an error in the sidebar. Only the outer programs deal with files:

- **Desktop:** the program wraps the shared handler and opens the dialogs of [`ui.desktop`](https://github.com/anomalyco/blood/blob/5e39bf1df33b6f948a10ad29dc8060682bf0233d/pkg/ui/desktop/desktop.blood). On Linux it [reports that they are not supported](https://github.com/anomalyco/blood/blob/5e39bf1df33b6f948a10ad29dc8060682bf0233d/pkg/ui/desktop/desktop_stub.c). There the example shows this message.
- **Browser:** the page asks after every input that can press a button whether there is something to save, and offers it as a download. "Open" uses the browser's file picker.

## What was tested

In a throwaway copy with Blood 0.0.26 on Linux, with simplified types (nodes without a size, edges without handles):

- A generic document is written and read, and positions come back bit for bit.
- Writing 500 nodes and 499 edges, reading them, and writing them again took 0.35 ms native and 1.5 to 1.8 ms as WebAssembly in Node.js (the first time 5.8 ms). Both wrote the same text.
- `()` as a type argument is refused: "no impl of `std.Json` for `()`". An empty struct works.
- A number that is too large for `f32` is refused on reading. A position that is not a number would be written as `null`, but the editor never holds one.
- An error names the field and the byte: "field `x`: expected f32, found Token.True at byte 47".
- A desktop handler that opens a save dialog and writes a file passes `blood check`.

Only read in the source: the behavior of the dialogs on the Mac and on Windows.

## Risks / Trade-offs

- [Renaming a public field silently changes the file format] → A test compares a small document with a fixed text, and a stored file of format 1 must stay loadable.
- [A dialog blocks the window while it is open] → This is acceptable for the example. Whether the canvas continues properly afterwards is checked by hand on the Mac.
- [Blood changes its JSON form before 1.0] → The same fixed text notices it when the pinned version is raised.
- [Deeply nested application data exceeds the depth limit of `std.Json`] → It is reported as an error like any other bad text.
