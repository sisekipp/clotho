// Runs core_example.replay() as WebAssembly and compares its end state with the native build's.
// First: blood build core_example_web --cdylib --release --target wasm32-unknown-unknown -o target/core.wasm
// Then:  node examples/core/web/replay.mjs [target/core.wasm]
import { readFile } from 'node:fs/promises'

const source = await readFile(new URL('../tour_tests.blood', import.meta.url), 'utf8')
const expected = BigInt(source.match(/REPLAY_DIGEST: u64 = (\d+)/)[1])
const { instance: { exports: e } } = await WebAssembly.instantiate(await readFile(process.argv[2] ?? 'target/core.wasm'), {})
e.__wasm_call_ctors?.()
const digest = BigInt.asUintN(64, e.replay_digest())
console.log(digest === expected ? 'ok: both builds end in the same state' : `different end state: ${digest}, expected ${expected}`)
process.exit(digest === expected ? 0 : 1)
