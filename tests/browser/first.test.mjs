// Uses the first example of the README in a browser, in a project that has installed Clotho like any other.
// tests/install.sh builds it: bash tests/install.sh COMMIT, then `npm run first` in this folder.
import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { close, open, until } from './page.mjs'

after(close)

// Places in the window at the start.
const SPIN = [200, 204], SPIN_OUT = [280, 228], WEAVE_IN = [420, 228], SPIN_NAME = [200, 228]

// This program cannot write its graph, so the tests look at what a screen reader finds.
const found = app => app.page.evaluate(() => [...document.querySelectorAll('#access button, #access input')].map(control => {
  const at = control.getBoundingClientRect()
  return { name: control.ariaLabel, value: control.value, on: control.ariaPressed === 'true', x: at.x, y: at.y, w: at.width }
}))
const node = async (app, n) => (await found(app)).find(c => c.name === `Node ${n}`)
const edges = async app => (await found(app)).filter(c => c.name.startsWith('Edge'))

test('drag, connect, select, delete, rename and zoom', { timeout: 60_000 }, async () => {
  const app = await open()
  const start = await node(app, 1)
  await app.drag(SPIN, [200, 324])
  assert.equal((await node(app, 1)).y, start.y + 120)
  await app.click(700, 500)
  await app.keys('ControlOrMeta+z')
  assert.equal((await node(app, 1)).y, start.y)

  await app.drag(SPIN_OUT, WEAVE_IN)
  await app.click(...SPIN)
  await app.keys('Tab', 'Tab')
  await until('an edge', async () => (await edges(app)).length === 1)

  await app.keyboard.down('Shift')
  await app.drag([60, 150], [700, 300])
  await app.keyboard.up('Shift')
  assert.equal((await found(app)).filter(c => c.on).length, 2)
  await app.keys('Delete')
  assert.equal(await node(app, 1), undefined)
  await app.keys('ControlOrMeta+z')
  assert.ok(await node(app, 1))

  await app.click(...SPIN_NAME)
  await app.keys('End')
  await app.keyboard.type('dle')
  await until('the new name', async () => (await app.fields())[0] === 'spindle')

  await app.mouse.move(350, 150)
  await app.mouse.wheel(0, -100)
  await until('zoomed', async () => (await node(app, 1)).w > start.w)
  assert.deepEqual(await app.errors(), [])
  await app.close()
})

test('a shortcut of its own reaches the program, and others stay with the browser', { timeout: 60_000 }, async () => {
  const app = await open()
  const keys = async () => {
    await app.click(700, 500)
    await app.page.evaluate(() => globalThis.keys = [])
    await app.keys('ControlOrMeta+d', 'ControlOrMeta+k')
    return app.page.evaluate(() => globalThis.keys)
  }
  assert.deepEqual(await keys(), [])
  await app.page.route('**/', async route => {
    const page = await route.fetch()
    await route.fulfill({ response: page, body: (await page.text()).replace('start()', "start({ shortcuts: ['Mod+d'] })") })
  })
  await app.page.reload()
  await until('drawn again', async () => (await app.fields().catch(() => [])).length === 2)
  assert.deepEqual(await keys(), ['d'.charCodeAt(0)])
  await app.close()
})
