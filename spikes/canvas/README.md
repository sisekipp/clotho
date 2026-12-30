# Canvas spike

Throwaway prototype for the OpenSpec change `canvas-feasibility`: 500 nodes and 600 edges on Blood's `ui`, on the desktop and in the browser. It is not Clotho's API.

Drag a node to move it, drag empty space to pan, use the wheel to zoom, and drag from a right handle to a left handle to connect.

```sh
blood test spikes/canvas                        # layout, input and graph tests, no window needed
blood run clotho_spike_desktop.main             # desktop window
blood build clotho_spike_desktop.bench.main --release -o target/bench && target/bench

spikes/canvas/web/build.sh                      # browser build into target/web, needs wasm-ld
node spikes/canvas/web/replay.mjs               # same inputs, same end state as the native build
python3 -m http.server 8123 -d target/web       # then open http://localhost:8123
python3 spikes/canvas/web/measure.py            # then open http://localhost:8123/?bench&report
```

On macOS, `ui` needs Xcode Command Line Tools 16.3 or newer. The WebAssembly build needs `brew install llvm lld`.
