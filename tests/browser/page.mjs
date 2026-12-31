// Opens the example in a browser and lets tests use it like a person: with mouse, keyboard and fingers.
// What came out of it is read from the graph itself, not from pictures.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, posix } from 'node:path'
import { fileURLToPath } from 'node:url'

export const name = process.env.BROWSER ?? 'chromium'
const site = process.env.SITE ?? fileURLToPath(new URL('../../target/web', import.meta.url))
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.wasm': 'application/wasm' }

// Runs in the page before everything else. Keeps the program at hand, so that a test can read its graph at any time.
function probe() {
  globalThis.errors = []
  globalThis.keys = [] // that reach the program
  addEventListener('error', event => globalThis.errors.push(event.message))
  addEventListener('unhandledrejection', event => globalThis.errors.push(String(event.reason)))
  const instantiate = WebAssembly.instantiate
  WebAssembly.instantiate = async (...args) => {
    const { module, instance } = await instantiate.apply(WebAssembly, args)
    const own = instance.exports
    const step_surface = (handle, ...rest) => {
      globalThis.readGraph = () => {
        const count = own.write_file(handle, 0, 0) >>> 0, at = own.blood_alloc(count, 1) >>> 0
        own.write_file(handle, at, count)
        const text = new TextDecoder().decode(new Uint8Array(own.memory.buffer, at, count))
        own.blood_free(at, count)
        return JSON.parse(text)
      }
      if (rest[1] === 7) globalThis.keys.push(rest[3])
      return own.step_surface(handle, ...rest)
    }
    return { module, instance: { exports: { ...own, step_surface } } }
  }
}

const server = createServer(async (request, response) => {
  const asked = posix.normalize(new URL(request.url, 'http://x').pathname), path = asked === '/' ? '/index.html' : asked
  try {
    let body = await readFile(join(site, path))
    if (path === '/index.html') body = String(body).replace('<script', () => `<script>(${probe})()</script>\n<script`)
    response.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'text/plain' }).end(body)
  } catch {
    response.writeHead(404).end()
  }
})
await new Promise(done => server.listen(0, '127.0.0.1', done))
const browser = name === 'safari' ? await (await import('./safari.mjs')).launch() : await (await import('playwright'))[name].launch()

export async function close() {
  await browser.close()
  server.close()
}

// Tries again until `look` returns something true. Pictures and announcements come a moment after the input.
export async function until(what, look) {
  const end = Date.now() + 5000
  let last
  while (Date.now() < end) {
    last = await look()
    if (last) return last
    await new Promise(done => setTimeout(done, 25))
  }
  throw Error(`waited in vain: ${what}`)
}

export async function open(options = {}) {
  const context = await browser.newContext({ viewport: { width: 1180, height: 700 }, reducedMotion: 'reduce', ...options })
  const page = await context.newPage()
  page.on('filechooser', () => {}) // Playwright misses the second one without a listener that stays.
  await page.goto(`http://127.0.0.1:${server.address().port}/`)
  await until('the first picture', () => page.evaluate(() => !!globalThis.readGraph && document.querySelectorAll('#access input').length > 0))

  const { mouse, keyboard } = page
  const graph = () => page.evaluate(() => globalThis.readGraph())
  return {
    page, mouse, keyboard, graph,
    errors: () => page.evaluate(() => globalThis.errors),
    close: () => context.close(),
    node: async id => (await graph()).nodes.find(n => n.id === id),
    click: (x, y, how) => mouse.click(x, y, how),
    async drag(from, to, how) {
      await mouse.move(...from)
      await mouse.down(how)
      await mouse.move((from[0] + to[0]) / 2, (from[1] + to[1]) / 2)
      await mouse.move(...to)
      await mouse.up(how)
    },
    async keys(...all) { for (const key of all) await keyboard.press(key) },
    fields: () => page.evaluate(() => [...document.querySelectorAll('#access input')].map(field => field.value)),
    focus: () => page.evaluate(() => document.activeElement?.ariaLabel),
    said: () => page.evaluate(() => document.getElementById('said').textContent),
    picture: clip => page.screenshot({ clip }),
  }
}
