// Uses the example in a browser. Build it first with examples/flow/web/build.sh, then run `npm test` in this folder.
// BROWSER=firefox or BROWSER=webkit runs the same tests there, and BROWSER=safari in Safari on a Mac, which
// has to allow it once: safaridriver --enable.
import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { close, name, open, until } from './page.mjs'

after(close)

// Places in the window at the start, with the sidebar on the left.
const NUMBER_2 = [300, 133], NUMBER_3 = [300, 273], SUM = [580, 250], EMPTY = [560, 600]
const NUMBER_2_OUT = [418, 157], TEXT_OUT = [778, 77], SHOW_LEFT = [808, 231], SHOW_TOP = [883, 201]
const FIELD_2 = [290, 162], DOUBLE_2 = [383, 162]
const SAVE = [80, 436], OPEN = [80, 472]
// Safari goes only through fields with Tab alone, unless its settings say otherwise.
const TAB = process.platform === 'darwin' && /safari|webkit/.test(name) ? 'Alt+Tab' : 'Tab'
// The ids of these nodes in the graph.
const ID = { number2: 1, number3: 2, sum: 3, text: 4, show: 5 }

function using(title, run, options) {
  test(title, { timeout: 60_000 }, async t => {
    const app = await open(options)
    try {
      await run(app, t)
      assert.deepEqual(await app.errors(), [])
    } finally {
      await app.close()
    }
  })
}

// On GitHub's machines, Safari shows no page at all, not even a heading or a plain canvas.
if (!process.env.WITHOUT_PICTURE) using('the picture has nodes, and a dragged node moves in it', async app => {
  const place = { x: 220, y: 110, width: 210, height: 95 }
  const before = await app.picture(place), empty = await app.picture({ ...place, y: 480 })
  assert.notDeepEqual(before, empty)
  await app.drag(NUMBER_2, [300, 513])
  await until('the node is gone from its place', async () => !(await app.picture(place)).equals(before))
  await until('and is at the new one', async () => !(await app.picture({ ...place, y: 480 })).equals(empty))
})

using('dragging moves a node onto the grid, and undo takes it back', async app => {
  const start = (await app.node(ID.number2)).at
  await app.drag(NUMBER_2, [333, 172])
  assert.deepEqual((await app.node(ID.number2)).at, { x: 100, y: 160 })
  await app.keys('ControlOrMeta+z')
  assert.deepEqual((await app.node(ID.number2)).at, start)
})

using('Escape cancels a drag', async app => {
  const before = await app.graph()
  await app.mouse.move(...NUMBER_2)
  await app.mouse.down()
  await app.mouse.move(400, 300)
  await app.keys('Escape')
  await app.mouse.move(420, 320)
  await app.mouse.up()
  assert.deepEqual((await app.graph()).nodes, before.nodes)
})

using('a line can be drawn only to a target that fits', async app => {
  const { edges } = await app.graph()
  await app.drag(NUMBER_2_OUT, SHOW_TOP) // a number where a text belongs
  assert.equal((await app.graph()).edges.length, edges.length)
  await app.drag(NUMBER_2_OUT, SHOW_LEFT)
  const after = (await app.graph()).edges
  assert.ok(after.some(e => e.from.node === ID.number2 && e.to.node === ID.show), JSON.stringify(after))
})

using('an edge can be selected, and its label has a button to remove it', async app => {
  const { edges } = await app.graph()
  await app.click(463, 273)
  await app.click(480, 273)
  assert.equal((await app.graph()).edges.length, edges.length - 1)
  await app.click(...EMPTY)
  await app.keys('ControlOrMeta+z')
  assert.equal((await app.graph()).edges.length, edges.length)
})

using('select, delete, undo and redo', async app => {
  const ids = async () => (await app.graph()).nodes.map(n => n.id).sort()
  await app.click(...NUMBER_2)
  await app.keys('Backspace')
  assert.deepEqual(await ids(), [2, 3, 4, 5])
  await app.keys('ControlOrMeta+z')
  assert.deepEqual(await ids(), [1, 2, 3, 4, 5])
  await app.keys('ControlOrMeta+Shift+z')
  assert.deepEqual(await ids(), [2, 3, 4, 5])
  await app.keys('ControlOrMeta+z')

  await app.click(...NUMBER_2)
  await app.keyboard.down('ControlOrMeta')
  await app.click(...NUMBER_3)
  await app.keyboard.up('ControlOrMeta')
  await app.keys('Delete')
  assert.deepEqual(await ids(), [3, 4, 5])
  await app.keys('ControlOrMeta+z')

  await app.keyboard.down('Shift')
  await app.drag([200, 100], [470, 380])
  await app.keyboard.up('Shift')
  await app.keys('Delete')
  assert.deepEqual(await ids(), [3, 4, 5])
  await app.keys('ControlOrMeta+z', 'ControlOrMeta+a', 'Delete')
  assert.deepEqual(await ids(), [])
  await app.keys('ControlOrMeta+z')
  assert.deepEqual(await ids(), [1, 2, 3, 4, 5])
})

using('fields and buttons in nodes', async app => {
  await app.click(...FIELD_2)
  await app.keys('End', 'Backspace')
  await app.keyboard.type('40')
  await until('typed', async () => (await app.fields())[0] === '40')
  await app.keys('ArrowLeft', 'Delete')
  await until('the keys stay in the field', async () => (await app.fields())[0] === '4')
  await app.click(...DOUBLE_2)
  await until('doubled', async () => (await app.fields())[0] === '8')
  const { nodes } = await app.graph()
  assert.equal(nodes.length, 5)
  assert.deepEqual(nodes[0].at, { x: 60, y: 120 })
})

using('copy, cut and paste', async app => {
  await app.click(...NUMBER_2)
  await app.keys('ControlOrMeta+c', 'ControlOrMeta+v')
  const { nodes } = await app.graph()
  assert.equal(nodes.length, 6)
  assert.deepEqual(nodes.at(-1).at, { x: 80, y: 140 })
  await app.click(...EMPTY)
  await app.keys('ControlOrMeta+a', 'ControlOrMeta+x')
  assert.equal((await app.graph()).nodes.length, 0)
  await app.keys('ControlOrMeta+v')
  const pasted = await app.graph()
  assert.equal(pasted.nodes.length, 6)
  assert.equal(pasted.edges.length, 4)
})

using('arrow keys move, and a held key is one step to undo', async app => {
  const start = (await app.node(ID.sum)).at
  await app.click(...SUM)
  for (let i = 0; i < 5; i++) await app.keyboard.down('ArrowDown')
  await app.keyboard.up('ArrowDown')
  const { at } = await app.node(ID.sum)
  assert.equal(at.x, start.x)
  assert.ok(at.y > start.y)
  await app.keys('ControlOrMeta+z')
  assert.deepEqual((await app.node(ID.sum)).at, start)
})

using('the wheel zooms the canvas and not the page', async app => {
  await app.mouse.move(600, 220)
  await app.mouse.wheel(0, -100)
  const { zoom } = await until('zoomed', async () => { const { view } = await app.graph(); return view.zoom > 1 && view })
  if (name !== 'safari') { // Its driver sends no wheel event while Ctrl is held.
    await app.keyboard.down('Control')
    await app.mouse.wheel(0, -20)
    await app.keyboard.up('Control')
    await until('zoomed with Ctrl', async () => (await app.graph()).view.zoom > zoom)
  }
  assert.equal(await app.page.evaluate(() => visualViewport.scale), 1)
})

using('a pinch on a trackpad zooms in Safari', async app => {
  // No driver can pinch, so these are the events that Safari would send.
  const kept = await app.page.evaluate(() => ['gesturestart', 'gesturechange', 'gesturechange', 'gestureend'].map((type, i) => {
    const event = Object.assign(new Event(type, { bubbles: true, cancelable: true }), { scale: [1, 1.5, 2, 2][i], clientX: 168, clientY: 0 })
    return document.getElementById('surface').dispatchEvent(event)
  }))
  assert.deepEqual(kept, [false, false, false, false]) // so the page itself does not zoom
  const { view } = await app.graph()
  assert.ok(Math.abs(view.zoom - 2) < 0.05, JSON.stringify(view))
  assert.ok(Math.hypot(view.x, view.y) < 2, JSON.stringify(view))
})

using('the middle button and an empty place pan', async app => {
  const nodes = (await app.graph()).nodes
  await app.drag(SUM, [610, 290], { button: 'middle' })
  const { view } = await app.graph()
  assert.ok(Math.abs(view.x) >= 20 && Math.abs(view.y) >= 20, JSON.stringify(view))
  await app.drag(EMPTY, [530, 560])
  const back = await app.graph()
  assert.ok(Math.hypot(back.view.x, back.view.y) < 5, JSON.stringify(back.view))
  assert.deepEqual(back.nodes, nodes)
})

using('right click opens a menu that deletes', async app => {
  await app.click(...SUM, { button: 'right' })
  await app.click(620, 324)
  assert.equal(await app.node(ID.sum), undefined)
  await app.keys('ControlOrMeta+z')
  assert.ok(await app.node(ID.sum))
})

using('nodes can be resized, grouped and dragged along', async app => {
  await app.click(...NUMBER_3)
  await app.drag([418, 325], [498, 325])
  assert.ok((await app.node(ID.number3)).size.w > 190)
  await app.keys('ControlOrMeta+z')

  await app.click(...SUM)
  await app.keyboard.down('ControlOrMeta')
  await app.click(868, 250)
  await app.keyboard.up('ControlOrMeta')
  await app.click(868, 250, { button: 'right' })
  await app.click(900, 408)
  const group = (await app.node(ID.sum)).parent
  assert.ok(group)
  assert.equal((await app.node(ID.show)).parent, group)
})

using('Tab reaches nodes by name, and what happens is announced', async app => {
  const to = async label => {
    for (let i = 0; i < 60; i++) {
      await app.keys(TAB)
      if (await app.focus() === label) return
    }
    assert.fail(`Tab never reached ${label}`)
  }
  await app.page.evaluate(() => document.body.focus())
  await to('Number 2')
  await to('Sum')
  await app.keys('Enter', 'ArrowDown')
  await until('moved', async () => /^Moved to 340, 220$/.test(await app.said()))
  assert.equal(await app.focus(), 'Sum')
  await app.keys('ControlOrMeta+ArrowRight')
  await until('the next node', async () => await app.focus() === 'Show')
  const unnamed = await app.page.evaluate(() => [...document.querySelectorAll('#access button, #access input')].filter(c => !c.ariaLabel).map(c => c.outerHTML))
  assert.deepEqual(unnamed, [])
})

// Safari's driver can neither download nor choose files.
if (name !== 'safari') using('save and open a file', async app => {
  const folder = await mkdtemp(join(tmpdir(), 'clotho-'))
  const save = async to => {
    const download = app.page.waitForEvent('download')
    await app.click(...SAVE)
    await (await download).saveAs(join(folder, to))
    return readFile(join(folder, to), 'utf8')
  }
  const load = async from => {
    const chooser = app.page.waitForEvent('filechooser')
    await app.click(...OPEN)
    await (await chooser).setFiles(join(folder, from))
  }
  const first = await save('first.json')
  await app.click(...NUMBER_2)
  await app.keys('ControlOrMeta+a', 'Delete')
  assert.equal((await app.graph()).nodes.length, 0)
  await load('first.json')
  await until('drawn without another input', async () => (await app.fields()).length === 3)
  assert.equal(await save('second.json'), first)
  await writeFile(join(folder, 'bad.json'), '{"format":1,\n"nodes":[{"id":true}]}')
  await load('bad.json')
  assert.equal(await save('third.json'), first)
})

// Only Chromium lets a test place several fingers.
if (name === 'chromium') using('fingers: pinch, pan, and a long press for the menu', async app => {
  const devtools = await app.page.context().newCDPSession(app.page)
  const touch = (type, ...points) => devtools.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) })
  await touch('touchStart', [500, 500])
  await touch('touchStart', [500, 500], [600, 500])
  for (let i = 1; i <= 5; i++) await touch('touchMove', [500 - i * 10, 500], [600 + i * 10, 500])
  await touch('touchEnd')
  const { view } = await app.graph()
  assert.ok(view.zoom > 1.5, JSON.stringify(view))
  await touch('touchStart', [300, 500])
  await touch('touchMove', [330, 530])
  await touch('touchMove', [340, 540])
  await touch('touchEnd')
  assert.notDeepEqual((await app.graph()).view, view)

  await app.page.reload()
  await until('drawn again', async () => (await app.fields().catch(() => [])).length === 3)
  const before = await app.picture()
  await touch('touchStart', SUM)
  await until('the menu', async () => !(await app.picture()).equals(before))
  await touch('touchEnd')
  await app.click(620, 324)
  assert.equal(await app.node(ID.sum), undefined)
}, { hasTouch: true })
