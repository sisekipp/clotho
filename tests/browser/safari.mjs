// The part of Playwright that the tests need, for the real Safari through its WebDriver.
import { execFile, spawn } from 'node:child_process'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'

const PORT = 4723
const KEYS = {
  Backspace: '\uE003', Tab: '\uE004', Enter: '\uE007', Shift: '\uE008', Control: '\uE009', Alt: '\uE00A', Escape: '\uE00C', End: '\uE010',
  ArrowLeft: '\uE012', ArrowUp: '\uE013', ArrowRight: '\uE014', ArrowDown: '\uE015', Delete: '\uE017', Meta: '\uE03D', ControlOrMeta: '\uE03D',
}
const MODIFIERS = ['Shift', 'Control', 'Alt', 'Meta', 'ControlOrMeta']
const BUTTONS = { left: 0, middle: 1, right: 2 }
const wait = ms => new Promise(done => setTimeout(done, ms))

async function ask(method, path, body) {
  const response = await fetch(`http://127.0.0.1:${PORT}${path}`, { method, body: body && JSON.stringify(body) })
  const { value } = await response.json()
  if (value?.error) throw Error(`${value.error}: ${value.message}`)
  return value
}

export async function launch() {
  const driver = spawn('safaridriver', ['--port', PORT], { stdio: 'inherit' })
  await wait(1500)
  return { newContext: context, close: async () => { driver.kill() } }
}

async function context({ viewport }) {
  const { sessionId } = await ask('POST', '/session', { capabilities: { alwaysMatch: { browserName: 'safari' } } })
  const at = `/session/${sessionId}`
  const evaluate = (run, ...args) => ask('POST', `${at}/execute/sync`, { script: `return (${run}).apply(null, arguments)`, args })
  // Safari forgets a held key between two requests, so every request with the mouse presses it again.
  const held = []
  const act = (type, id, action) => {
    const own = { type, id, actions: [...held.map(() => ({ type: 'pause', duration: 0 })), action] }
    if (type === 'pointer') own.parameters = { pointerType: 'mouse' }
    if (type === 'key' || !held.length) own.actions = [action]
    const keys = { type: 'key', id: 'keys', actions: held.map(value => ({ type: 'keyDown', value })) }
    return ask('POST', `${at}/actions`, { actions: type === 'key' || !held.length ? [own] : [keys, own] })
  }
  const folder = await mkdtemp(join(tmpdir(), 'safari-'))
  // The window is larger than the page in it.
  await ask('POST', `${at}/window/rect`, { width: viewport.width, height: viewport.height + 100 })
  const [w, h] = await evaluate(() => [innerWidth, innerHeight])
  await ask('POST', `${at}/window/rect`, { width: 2 * viewport.width - w, height: 2 * viewport.height + 100 - h })

  let place = [0, 0]
  const mouse = {
    move(x, y) {
      place = [x, y].map(Math.round)
      return act('pointer', 'mouse', { type: 'pointerMove', duration: 0, x: place[0], y: place[1] })
    },
    down: ({ button = 'left' } = {}) => act('pointer', 'mouse', { type: 'pointerDown', button: BUTTONS[button] }),
    up: ({ button = 'left' } = {}) => act('pointer', 'mouse', { type: 'pointerUp', button: BUTTONS[button] }),
    async click(x, y, how) {
      await mouse.move(x, y)
      await mouse.down(how)
      await mouse.up(how)
    },
    wheel: (deltaX, deltaY) => act('wheel', 'wheel', { type: 'scroll', duration: 0, x: place[0], y: place[1], deltaX, deltaY }),
  }
  const keyboard = {
    down(key) {
      const value = KEYS[key] ?? key
      if (MODIFIERS.includes(key)) held.push(value)
      return act('key', 'keys', { type: 'keyDown', value })
    },
    up(key) {
      const value = KEYS[key] ?? key
      if (held.includes(value)) held.splice(held.indexOf(value), 1)
      return act('key', 'keys', { type: 'keyUp', value })
    },
    // In one request, because Safari can lose the release of a key that comes with the next one.
    press(shortcut) {
      const keys = shortcut.split('+').map(key => KEYS[key] ?? key)
      const actions = [...keys.map(value => ({ type: 'keyDown', value })), ...keys.toReversed().map(value => ({ type: 'keyUp', value }))]
      return ask('POST', `${at}/actions`, { actions: [{ type: 'key', id: 'keys', actions }] })
    },
    async type(text) { for (const key of text) await keyboard.press(key) },
  }
  const page = {
    mouse, keyboard, evaluate,
    on() {},
    goto: url => ask('POST', `${at}/url`, { url }),
    async screenshot({ clip } = {}) {
      const picture = await ask('GET', `${at}/screenshot`)
      if (!clip) return Buffer.from(picture, 'base64')
      // With the tool of the Mac, because the page does not get its own picture back.
      const file = join(folder, 'page.png'), scale = await evaluate(() => devicePixelRatio)
      const [x, y, w, h] = [clip.x, clip.y, clip.width, clip.height].map(n => Math.round(n * scale))
      await writeFile(file, picture, 'base64')
      await promisify(execFile)('sips', ['-c', h, w, '--cropOffset', y, x, file].map(String))
      return readFile(file)
    },
  }
  return { newPage: async () => page, close: () => ask('DELETE', at) }
}
