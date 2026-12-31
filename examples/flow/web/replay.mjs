// Plays the inputs of replay_tests.blood into the WebAssembly build and compares the end state.
// Run after build.sh: node examples/flow/web/replay.mjs [target/web/surface.wasm]
import { readFile } from 'node:fs/promises'

const EXPECTED = 3385638949565569890n // REPLAY_DIGEST in replay_tests.blood
const TICK = 1, RESIZE = 2, MOVE = 3, DOWN = 4, UP = 5, SCROLL = 6, KEY = 7
const CMD = 1, SHIFT = 2, REPEAT = 16, RIGHT = 1 << 16
const ARROW_DOWN = 63233

const { instance: { exports: e } } = await WebAssembly.instantiate(await readFile(process.argv[2] ?? 'target/web/surface.wasm'), {})
e.__wasm_call_ctors?.()
const handle = e.open_surface(1280, 800, 1)
const header = e.blood_alloc(128, 16)
let now = 0n
const step = (kind, mods, a, b, ms = 16) => e.step_surface(handle, now += BigInt(ms) * 1_000_000n, kind, mods, a, b, header, 32)
const point = (kind, mods, x, y) => step(kind, mods, x * 16, y * 16)
const drag = (mods, x0, y0, x1, y1) => { point(MOVE, mods, x0, y0); point(DOWN, mods, x0, y0); point(MOVE, mods, x1, y1); point(UP, mods, x1, y1) }

point(RESIZE, 0, 1280, 800)
drag(0, 300, 132, 337, 95)
drag(0, 458, 117, 806, 233)
drag(0, 458, 117, 883, 201)
drag(0, 463, 270, 463, 270)
drag(0, 508, 243, 806, 233)
drag(RIGHT, 580, 250, 580, 250)
drag(0, 620, 268, 620, 268)
for (const mods of [0, REPEAT, SHIFT]) step(KEY, mods, ARROW_DOWN, 0)
for (let i = 0; i < 2; i++) step(KEY, CMD, 122, 0)
for (let i = 0; i < 2; i++) drag(0, 500, 500, 500, 500)
step(KEY, CMD, 122, 0)
drag(0, 458, 117, 600, 600)
drag(0, 640, 618, 640, 618)
step(KEY, CMD, 122, 0)
drag(0, 300, 270, 300, 270)
drag(0, 418, 325, 478, 325)
drag(0, 338, 235, 338, 235)
drag(0, 300, 270, 320, 290)
drag(0, 320, 290, 300, 270)
drag(0, 338, 235, 338, 235)
drag(RIGHT, 300, 270, 300, 270)
drag(0, 366, 372, 366, 372)
drag(0, 384, 235, 384, 235)
drag(0, 80, 412, 80, 412)
point(MOVE, 0, 600, 400)
point(SCROLL, 0, 0, -60)
drag(0, 700, 600, 740, 560)
drag(SHIFT, 720, 700, 215, 45)
step(KEY, 0, 127, 0)
step(KEY, CMD, 122, 0)
step(KEY, CMD, 97, 0)
for (const key of 'cvxvv') step(KEY, CMD, key.charCodeAt(0), 0)
drag(0, 80, 285, 80, 285)
drag(0, 1150, 700, 1190, 740)
drag(0, 194, 690, 194, 690)
point(DOWN, SHIFT, 700, 790)
point(MOVE, SHIFT, 1270, 700)
for (let i = 0; i < 5; i++) step(TICK, 0, 0, 0, 20)
step(KEY, 0, 27, 0, 8)
point(UP, 0, 1270, 700)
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
