// Plays the inputs of replay_tests.blood into the WebAssembly build and compares the end state.
// Run after build.sh: node examples/flow/web/replay.mjs [target/web/surface.wasm]
import { readFile } from 'node:fs/promises'

const EXPECTED = 16022830573556645462n // REPLAY_DIGEST in replay_tests.blood
const RESIZE = 2, MOVE = 3, DOWN = 4, UP = 5, SCROLL = 6, KEY = 7
const CMD = 1, SHIFT = 2

const { instance: { exports: e } } = await WebAssembly.instantiate(await readFile(process.argv[2] ?? 'target/web/surface.wasm'), {})
e.__wasm_call_ctors?.()
const handle = e.open_surface(1280, 800, 1)
const header = e.blood_alloc(128, 16)
let now = 0n
const step = (kind, mods, a, b) => e.step_surface(handle, now += 16_000_000n, kind, mods, a, b, header, 32)
const point = (kind, mods, x, y) => step(kind, mods, x * 16, y * 16)
const drag = (mods, x0, y0, x1, y1) => { point(MOVE, mods, x0, y0); point(DOWN, mods, x0, y0); point(MOVE, mods, x1, y1); point(UP, mods, x1, y1) }

point(RESIZE, 0, 1280, 800)
drag(0, 300, 132, 337, 95)
drag(0, 458, 117, 806, 233)
drag(0, 458, 117, 883, 201)
drag(0, 463, 270, 463, 270)
drag(0, 508, 243, 806, 233)
point(MOVE, 0, 600, 400)
point(SCROLL, 0, 0, -60)
drag(0, 700, 600, 740, 560)
drag(SHIFT, 720, 700, 172, 5)
step(KEY, 0, 127, 0)
step(KEY, CMD, 122, 0)
step(KEY, CMD, 97, 0)
for (const key of 'cvxvv') step(KEY, CMD, key.charCodeAt(0), 0)
drag(0, 80, 285, 80, 285)
drag(0, 1150, 700, 1190, 740)
drag(0, 194, 690, 194, 690)
drag(0, 80, 436, 80, 436)
const SAVE = 1, OPEN = 2 // what take_wanted returns
if (e.take_wanted(handle) !== SAVE) throw Error('Save was not pressed')
const size = e.write_file(handle, 0, 0), file = e.blood_alloc(size, 1)
e.write_file(handle, file, size)
drag(0, 80, 212, 80, 212)
drag(0, 80, 472, 80, 472)
if (e.take_wanted(handle) !== OPEN) throw Error('Open was not pressed')
e.open_file(handle, file, size)

const digest = BigInt.asUintN(64, e.state_digest(handle))
console.log(digest === EXPECTED ? 'ok: both builds end in the same state' : `different end state: ${digest}, expected ${EXPECTED}`)
process.exit(digest === EXPECTED ? 0 : 1)
