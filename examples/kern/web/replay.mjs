// Runs kern.replay() as WebAssembly and compares its end state with the native build's.
// First: blood build kern_web --cdylib --release --target wasm32-unknown-unknown -o target/kern.wasm
// Then:  node examples/kern/web/replay.mjs [target/kern.wasm]
import { readFile } from 'node:fs/promises'

const source = await readFile(new URL('../kern_tests.blood', import.meta.url), 'utf8')
const expected = BigInt(source.match(/REPLAY_DIGEST: u64 = (\d+)/)[1])
const { instance: { exports: e } } = await WebAssembly.instantiate(await readFile(process.argv[2] ?? 'target/kern.wasm'), {})
e.__wasm_call_ctors?.()
const digest = BigInt.asUintN(64, e.replay_digest())
console.log(digest === expected ? 'ok: both builds end in the same state' : `different end state: ${digest}, expected ${expected}`)
process.exit(digest === expected ? 0 : 1)
