# Core report

As of December 30, 2026, commit [`88b8329`](https://github.com/sisekipp/clotho/tree/88b8329), Blood 0.0.26. Belongs to the change [`core-without-ui`](../openspec/changes/archive/2026-12-29-core-without-ui/proposal.md).

**Result:** the core stays within all time limits of the specs, and all 31 tests pass on the Mac and on Linux.

## Times on the reference device

Mac mini with M4, release build, 10,000 nodes and 12,000 edges. Every value is the slowest of 50 rounds.

| Change | Run 1 | Run 2 | Run 3 | Limit |
|---|---:|---:|---:|---:|
| Move a node | 0.001 ms | 0.002 ms | 0.001 ms | 4 ms |
| Connect | 0.18 ms | 0.06 ms | 0.07 ms | 4 ms |
| Remove a node | 0.18 ms | 0.18 ms | 0.18 ms | 4 ms |
| Undo the removal | 0.31 ms | 0.15 ms | 3.12 ms | 4 ms |
| Remove everything | 3.6 ms | 1.2 ms | 19.1 ms | 100 ms |
| Undo removing everything | 2.7 ms | 0.3 ms | 0.6 ms | 100 ms |

Other programs kept the Mac very busy during the measurement (load average 21 to 23). They are probably the reason for the two outliers in run 3, but that is not proven.

To measure again:

```sh
blood build core_example_cli --release -o target/core
./target/core bench
```

## Browser

[`core_example.replay()`](../examples/core/replay.blood) plays a fixed sequence of moving, selecting, deleting, undoing, redoing and fitting on 300 nodes. On Linux, the native build and WebAssembly (run in Node) end in the same state, and the Mac arrives at the same value natively. Times in the browser were not measured.

```sh
blood build core_example_web --cdylib --release --target wasm32-unknown-unknown -o target/core.wasm
node examples/core/web/replay.mjs
```

## Tests

The scenarios of the specs are in [`editor_tests.blood`](../pkg/clotho_core/editor_tests.blood), [`selection_tests.blood`](../pkg/clotho_core/selection_tests.blood) and [`viewport_tests.blood`](../pkg/clotho_core/viewport_tests.blood); the measurement above checks the time limits. A [random test](../pkg/clotho_core/random_tests.blood) performs 10,000 mixed steps and compares the graph with the expected state after each one.
