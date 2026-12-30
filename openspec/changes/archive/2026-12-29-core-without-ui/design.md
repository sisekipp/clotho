# Design

## Context

The starting point is the prototype in [`spikes/canvas/model.blood`](https://github.com/sisekipp/clotho/blob/d3a9c7e/spikes/canvas/model.blood) and the [feasibility report](../../../../docs/feasibility.md). Motivation and scope are in [proposal.md](proposal.md), the behavior is in the specs.

Blood is pinned to 0.0.26. Links to Blood point at the commit of that version.

## Goals / Non-Goals

**Goals:**

- The compiler keeps applications from changing the graph behind the back of its rules and its history.
- The application's own data needs to be neither copyable nor comparable.
- The canvas change needs no changes to the data model.

**Non-Goals:**

- Several writers at once, and merging separate histories.
- A spatial index. At the target size, one pass over all nodes is enough.

## Decisions

### 1. A package of its own, `clotho_core`; the interface follows as `clotho`

`pkg/clotho_core` depends only on the standard library and asks for no capabilities (`caps: []`). `ui` contains native code and requires `allow_ffi` from everyone who uses it, as [`spikes/canvas/package.blood`](https://github.com/sisekipp/clotho/blob/d3a9c7e/spikes/canvas/package.blood) shows. Someone who only needs the graph should not have to allow that.

The names follow React Flow: most people add [`@xyflow/react`](https://github.com/xyflow/xyflow/blob/main/packages/react/package.json), which brings the core [`@xyflow/system`](https://github.com/xyflow/xyflow/tree/main/packages/system) along. That is why the package with the interface gets the short name. Unlike theirs, our core contains nothing tied to a browser and may be used on its own.

Alternative: one package for everything. It would be easier to add, but would rule out servers and the terminal.

### 2. An `Editor<N, E>` owns everything, reading goes through functions

`N` is the data of each node, `E` the data of each edge. Graph, history and selection live in private fields of an `Editor`. The viewport is a value of its own that is always valid and that the application replaces directly. Changes go only through the editor's functions, reading through borrowed slices. Selection and history can therefore never drift away from the graph.

React Flow leaves nodes and edges to the application's state instead and reports changes through callbacks ([API](https://reactflow.dev/api-reference/react-flow)). That suits React; in Blood, every application would have to enforce the rules itself.

### 3. Ids count up, lookup is a binary search

`NodeId` and `EdgeId` are types of their own around an increasing `u64`. Nodes and edges are stored without gaps in one `Vec` each, in the order they were added, which is also the drawing order. Because ids only grow and undo writes back to the old place, both lists are always sorted by id. A binary search finds every element without an index to maintain.

If the drawing order should become changeable later, it needs a field of its own.

Alternative: a `Map` from id to position. That was the first plan, but it would have to be rebuilt after every removal.

Alternative: [`SlotMap`](https://github.com/anomalyco/blood/blob/5e39bf1df33b6f948a10ad29dc8060682bf0233d/std/slot_map.blood) from the standard library. It assigns keys itself and invalidates them on removal, so a node would get a new id after undo. Removal also changes the order there. Both contradict the specs.

### 4. Handles are part of the node's data

A handle has a number chosen by the application, a direction (source or target), a side of the node and a relative place on that side. An edge refers to a node and a number. Duplicate numbers on one node are refused. The core therefore knows the ends of every edge before anything is drawn.

In React Flow, handles come from the drawn [`Handle` component](https://reactflow.dev/docs/api/handle). That would tie the core to an interface.

### 5. The history stores inverses, not copies

Every change records what its way back needs. On removal, the node moves into the history with its data, and on undo it moves back. Undoing yields the opposite direction each time, and that becomes redo. One function thus covers both directions.

Alternative: snapshots of the whole graph, as in [React Flow's example](https://reactflow.dev/examples/interaction/undo-redo). In Blood, all application data would have to be copyable, and 200 steps would keep 200 graphs in memory.

### 6. Grouping with begin, commit and cancel

- Without an open group, every change is a step of its own.
- Within a group, the history keeps only the first position of each node. A long drag therefore does not grow with the number of intermediate moves.
- On commit, positions that did not change are dropped. If nothing is left, there is no step.
- Steps to redo are discarded only on commit, so cancelling restores them too.
- A second group within the first is an error. An interface only ever has one gesture, and nesting would hide a forgotten commit.

### 7. Removal works in a single pass

Removal takes a set of ids and compacts nodes and edges in one pass each. The history stores the removed elements, and undo merges them back by id in one pass. Inserting them one by one would shift all following nodes every time and grow quadratically at 10,000 nodes.

### 8. The application's rules are passed with the call

In Blood, a function that captures its surroundings cannot be stored, only passed directly to a call. Checking ahead and connecting therefore take the rule as an argument. Both use the same check, and each has a short form without a rule.

### 9. Failures are part of the signature

Unknown ids, invalid measurements and refused connections are types of their own behind `fails`. The reason for a refusal is an enum, so that an interface can show it. Undo and redo only return true or false, because an empty history is not a failure.

### 10. What was tested and what was not

Run with Blood 0.0.26 on Linux in throwaway packages:

| Assumption | Result |
|---|---|
| A generic editor with data that cannot be copied, removal and undo including an edge | test passes |
| Removing one node and undoing it with a rebuilt index at 10,000 nodes without edges | 1.6 ms, one run in test mode |
| Access to private fields from another package | refused by the compiler |
| A rule with a captured variable as an argument from another package | test passes |
| Replacing a node's data and keeping the old data | `std.mem.replace` requires `std.Storable`. The core takes the node apart instead and thereby accepts any type |

Only read in the source code: how `SlotMap` behaves. Measurements and the comparison with WebAssembly are in [`docs/core.md`](../../../../docs/core.md).

## Risks / Trade-offs

- [The compiler is young, and generic code across packages may hit limits] → The first group of tasks builds the editor and the example in two packages before the rest follows.
- [`f32` loses precision at far away coordinates] → `ui` also calculates in `f32`. The spec guarantees ±100,000 world units for visible points.
- [The history keeps deleted data alive] → A limit of 200 steps, adjustable down to zero.
