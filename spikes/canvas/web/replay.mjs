// Plays the inputs of the replay test in view_tests.blood into the WebAssembly build and compares
// the end state. Run after build.sh: node spikes/canvas/web/replay.mjs [target/web/surface.wasm]
import { readFile } from 'node:fs/promises'

const EXPECTED = 13108156649144459721n // REPLAY_DIGEST in view_tests.blood
const RESIZE = 2, MOVE = 3, DOWN = 4, UP = 5, SCROLL = 6

const { instance: { exports: e } } = await WebAssembly.instantiate(await readFile(process.argv[2] ?? 'target/web/surface.wasm'), {})
e.__wasm_call_ctors?.()
const handle = e.open_surface(1280, 800, 1)
const header = e.blood_alloc(128, 16)
let now = 0n
const step = (kind, x, y) => e.step_surface(handle, now += 16_000_000n, kind, 0, Math.round(x * 16), Math.round(y * 16), header, 32)
const drag = (x0, y0, x1, y1) => { step(MOVE, x0, y0); step(DOWN, x0, y0); step(MOVE, x1, y1); step(UP, x1, y1) }
// The host's wheel deltas run against ui.Input.Wheel.
const wheel = (x, y, dy) => { step(MOVE, x, y); step(SCROLL, 0, -dy) }

step(RESIZE, 1280, 800)
drag(640, 780, 600, 760)
wheel(100, 100, -120)
wheel(100, 100, -80)
drag(640, 799, 940, 899)
drag(147, 29, 180, 50)
drag(218, 40, 356, 14)

const digest = BigInt.asUintN(64, e.state_digest(handle))
console.log(digest === EXPECTED ? 'ok: both builds end in the same state' : `different end state: ${digest}, expected ${EXPECTED}`)
process.exit(digest === EXPECTED ? 0 : 1)
