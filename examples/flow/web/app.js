// Starts Blood's browser host and adds what it leaves out for a node canvas: modifier keys with the
// pointer, the right and middle buttons, two fingers and long presses, Delete, Backspace, arrow keys and
// shortcuts, pinching, and fast drawing of many labels. All of it sits in front of the unchanged host.
import { settle } from './bands.js'

const RESIZE = 2, MOVE = 3, DOWN = 4, UP = 5, SCROLL = 6, KEY = 7, ACTION = 17 // event kinds of ui.engine
const CMD = 1, SHIFT = 2, ALT = 4, CTRL = 8, REPEAT = 16, RIGHT = 1 << 16, MIDDLE = 2 << 16 // its modifier and button bits
// The keys that the program gets with Cmd or Ctrl. The browser keeps all others, such as the one for a new
// tab. Add those of your own shortcuts.
const WITH_CMD = /^[acvxz]$/i, WITH_CMD_SHIFT = /^z$/i
const PINCH_GAIN = 2.2
const mac = /^(Mac|iP)/.test(navigator.platform)
const params = new URLSearchParams(location.search)
const surface = document.getElementById('surface')

// Blood calls the main shortcut key "cmd" on every platform.
const modsOf = e => (e.shiftKey ? SHIFT : 0) | (e.altKey ? ALT : 0)
  | ((mac ? e.metaKey : e.ctrlKey) ? CMD : 0) | ((mac ? e.ctrlKey : e.metaKey) ? CTRL : 0)

// The host passes no modifiers along, so they are added between the host and the WebAssembly module.
let pointerMods = 0, keyMods = 0
// A wheel movement to add to the next pointer movement.
let scroll = null
// The bytes of a file to open with the next event, and the size of the surface in 16ths of a point.
let opened = null, size = [0, 0]
let reopen // for bench.js

// "Save" becomes a download and "Open" the browser's file picker.
const picker = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json' })
picker.addEventListener('change', async () => {
  const [file] = picker.files
  picker.value = '' // so that the same file can be opened again
  if (!file) return
  opened = new Uint8Array(await file.arrayBuffer())
  pass(new PointerEvent('pointermove', { bubbles: true, isPrimary: true, pointerId, clientX: -1, clientY: -1 }))
})
function serve(own, handle) {
  const wanted = own.take_wanted(handle)
  if (wanted === 2) picker.click()
  if (wanted !== 1) return
  const count = own.write_file(handle, 0, 0) >>> 0, ptr = own.blood_alloc(count, 1) >>> 0
  own.write_file(handle, ptr, count)
  const url = URL.createObjectURL(new Blob([new Uint8Array(own.memory.buffer, ptr, count).slice()], { type: 'application/json' }))
  own.blood_free(ptr, count)
  Object.assign(document.createElement('a'), { href: url, download: 'graph.json' }).click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

// What Clotho announces goes into a live region of the page.
const said = document.getElementById('said')
function speak(own, handle) {
  const count = own.take_said(handle, 0, 0) >>> 0
  if (!count) return
  const ptr = own.blood_alloc(count, 1) >>> 0
  own.take_said(handle, ptr, count)
  const text = new TextDecoder().decode(new Uint8Array(own.memory.buffer, ptr, count))
  own.blood_free(ptr, count)
  // Screen readers stay silent if the text is the same as before.
  said.textContent = ''
  setTimeout(() => said.textContent = text, 50)
}

const instantiate = WebAssembly.instantiate
WebAssembly.instantiate = async (...args) => {
  const { module, instance } = await instantiate.apply(WebAssembly, args)
  const own = instance.exports
  const exports = { ...own }
  exports.step_surface = (handle, now, kind, mods, ...rest) => {
    const [a, b] = rest
    if (opened) {
      // The graph has changed without an input. A resize makes the host's module draw it.
      const data = opened, ptr = own.blood_alloc(data.length || 1, 1) >>> 0
      opened = null
      new Uint8Array(own.memory.buffer, ptr, data.length).set(data)
      own.open_file(handle, ptr, data.length)
      own.blood_free(ptr, data.length || 1)
      own.step_surface(handle, now, RESIZE, 0, ...size, ...rest.slice(2))
    }
    const held = kind === MOVE || kind === DOWN || kind === UP ? pointerMods : kind === KEY ? keyMods : 0
    let done = own.step_surface(handle, now, kind, mods | held, ...rest)
    if (kind === MOVE && scroll) {
      const [dx, dy, mods] = scroll
      scroll = null
      // Blood counts in 16ths of a point, and in the direction that the content moves.
      done = own.step_surface(handle, now, SCROLL, mods, Math.round(-dx * 16), Math.round(-dy * 16), ...rest.slice(2))
    }
    surface.classList.toggle('light', !own.state_dark(handle))
    if (kind === RESIZE) size = [a, b]
    if (kind === UP || kind === KEY || kind === ACTION) { serve(own, handle); speak(own, handle) }
    return done
  }
  // The host reads the shapes and texts of a frame before the characters. The last call is the moment to
  // correct what it has read. `cap` is the room in the host's memory: nothing was copied if it is too small.
  const planes = {}
  for (const name of ['quads', 'strokes', 'runs', 'clips']) {
    exports[`read_surface_${name}`] = (handle, ptr, cap) => {
      const count = own[`read_surface_${name}`](handle, ptr, cap)
      planes[name] = { ptr: ptr >>> 0, count: count >>> 0 <= cap ? count >>> 0 : 0 }
      return count
    }
  }
  exports.read_surface_text = (...args) => {
    const none = { ptr: 0, count: 0 }
    const { quads = none, strokes = none, runs = none, clips = none } = planes
    // `?bands` keeps the layers as Blood made them, to compare the picture and the speed.
    if (!params.has('bands')) settle(own.memory.buffer, quads, strokes, runs, clips)
    for (const name in planes) delete planes[name]
    return own.read_surface_text(...args)
  }
  if (params.has('bench')) {
    let large = 0
    exports.open_surface = (...args) => large = own.open_large(...args)
    // Reads the graph's own file `rounds` times and returns the milliseconds of each.
    reopen = rounds => {
      const count = own.write_file(large, 0, 0) >>> 0, ptr = own.blood_alloc(count, 1) >>> 0
      own.write_file(large, ptr, count)
      const times = []
      for (let i = 0; i < rounds; i++) {
        const t0 = performance.now()
        own.open_file(large, ptr, count)
        times.push(performance.now() - t0)
      }
      own.blood_free(ptr, count)
      return { bytes: count, times }
    }
  }
  return { module, instance: { exports } }
}

// Set while this file hands an event of its own to the host.
let passing = false
function pass(event) {
  passing = true
  try { return !surface.dispatchEvent(event) } finally { passing = false }
}

for (const type of ['pointerdown', 'pointermove', 'pointerup']) {
  window.addEventListener(type, e => { if (!passing) pointerMods = modsOf(e) }, { capture: true })
}

// Hands a pointer event with a button or modifiers of our choice to the host, which knows only the left one.
function point(type, x, y, mods, id = pointerId) {
  pointerMods = mods
  pass(new PointerEvent(type, { bubbles: true, cancelable: true, isPrimary: true, pointerId: id, clientX: x, clientY: y }))
  pointerMods = 0
}
function rightClick(x, y) {
  point('pointerdown', x, y, RIGHT)
  point('pointerup', x, y, RIGHT)
}
const ours = e => surface.contains(e.target) && !isText(e.target)

// This event covers the right button, Ctrl+click on a Mac and the menu key. For fingers, see below.
window.addEventListener('contextmenu', e => {
  if (!ours(e)) return
  e.preventDefault()
  if (e.pointerType !== 'touch') rightClick(e.clientX, e.clientY)
}, { capture: true })

// The middle button. Its movements reach the host like those of the left one.
let middle = null
window.addEventListener('pointerdown', e => {
  if (passing || e.button !== 1 || !ours(e)) return
  middle = e.pointerId
  point('pointerdown', e.clientX, e.clientY, MIDDLE, middle)
}, { capture: true })
window.addEventListener('pointerup', e => {
  if (passing || e.button !== 1 || middle !== e.pointerId) return
  middle = null
  pointerMods = MIDDLE
}, { capture: true })
// Otherwise browsers scroll the page with it.
window.addEventListener('mousedown', e => { if (e.button === 1 && ours(e)) e.preventDefault() }, { capture: true })

// Fingers. The first one works like a mouse. When a second one comes, what the first one began is canceled,
// and both together drag with the middle button and turn the wheel. `Flow.update` zooms by exp(-0.0045)
// per point of the wheel.
const LONG_PRESS = 500, SLACK = 3, PER_POINT = 0.0045
const fingers = new Map()
let press = 0, pinch = null, spent = false // whether the fingers on the screen have done their work
const between = () => {
  const [a, b] = [...fingers.values()]
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, far: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) }
}
function onFinger(e) {
  if (passing || e.pointerType !== 'touch') return
  const down = e.type === 'pointerdown', known = fingers.get(e.pointerId)
  if (down ? !ours(e) : !known) return
  if (down) {
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, from: [e.clientX, e.clientY] })
    clearTimeout(press)
    if (fingers.size === 1) {
      spent = false
      press = setTimeout(() => {
        spent = true
        point('pointercancel', e.clientX, e.clientY, 0, e.pointerId)
        rightClick(e.clientX, e.clientY)
      }, LONG_PRESS)
    } else if (fingers.size === 2) {
      if (!spent) point('pointercancel', e.clientX, e.clientY, 0, fingers.keys().next().value)
      spent = true
      const m = between()
      pinch = { far: m.far, turned: 0, id: e.pointerId, at: m }
      point('pointerdown', m.x, m.y, MIDDLE, pinch.id)
    }
  } else if (e.type === 'pointermove') {
    known.x = e.clientX; known.y = e.clientY
    if (Math.hypot(known.x - known.from[0], known.y - known.from[1]) > SLACK) clearTimeout(press)
    if (pinch && fingers.size === 2) {
      const m = pinch.at = between()
      const turn = -Math.log(m.far / pinch.far) / PER_POINT
      scroll = [0, turn - pinch.turned, CMD]
      pinch.turned = turn
      point('pointermove', m.x, m.y, 0, pinch.id)
      scroll = null
    }
  } else {
    clearTimeout(press)
    fingers.delete(e.pointerId)
    if (pinch) {
      point('pointerup', pinch.at.x, pinch.at.y, MIDDLE, pinch.id)
      pinch = null
    }
  }
  if (spent) e.stopImmediatePropagation()
}
for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) {
  window.addEventListener(type, onFinger, { capture: true })
}

const isText = node => node?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(node?.tagName)
// The host forwards only keys whose name is a single character. These are the codes of `ui.engine`.
const NAMED = { Backspace: '\x7f', Delete: '\uF728', ArrowUp: '\uF700', ArrowDown: '\uF701', ArrowLeft: '\uF702', ArrowRight: '\uF703' }
// With Cmd or Ctrl, they add a node or an edge to the selection. The host handles them without.
const PICK = { Enter: '\r', ' ': ' ' }

window.addEventListener('keydown', e => {
  if (passing || e.defaultPrevented || e.isComposing || isText(e.target)) return
  const mods = modsOf(e)
  const letter = (mods === CMD ? WITH_CMD : mods === (CMD | SHIFT) ? WITH_CMD_SHIFT : /$^/).test(e.key) ? e.key.toLowerCase() : null
  const arrow = e.key.startsWith('Arrow')
  const key = letter ?? (mods === 0 || arrow && (mods === SHIFT || mods === CMD) ? NAMED[e.key] : mods === CMD ? PICK[e.key] : null)
  if (!key) return
  keyMods = mods | (e.repeat ? REPEAT : 0)
  // The host prevents the browser's own reaction only if the canvas owns the keyboard.
  const taken = pass(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  keyMods = 0
  if (taken) { e.preventDefault(); e.stopImmediatePropagation() }
}, { capture: true })

// The host draws the whole canvas twice per wheel event, once for the pointer and once for the wheel, and
// several can arrive per frame. Collect them and hand them on as one pointer movement with a wheel movement.
// A trackpad pinch arrives as a wheel event with Ctrl held, which the host would ignore.
let wheel = null, pointerId = 1
window.addEventListener('pointermove', e => { pointerId = e.pointerId }, { capture: true })
window.addEventListener('wheel', e => {
  if (!surface.contains(e.target)) return
  e.preventDefault()
  e.stopImmediatePropagation()
  const unit = e.deltaMode === 1 ? 24 : e.deltaMode === 2 ? surface.clientHeight : 1
  const gain = unit * (e.ctrlKey ? PINCH_GAIN : 1)
  if (!wheel) {
    wheel = { x: 0, y: 0 }
    requestAnimationFrame(() => {
      const w = wheel
      wheel = null
      scroll = [w.x, w.y, w.mods]
      pass(new PointerEvent('pointermove', { bubbles: true, isPrimary: true, pointerId, clientX: w.at[0], clientY: w.at[1] }))
      scroll = null
    })
  }
  wheel.x += e.deltaX * gain
  wheel.y += e.deltaY * gain
  wheel.at = [e.clientX, e.clientY]
  // For a program where the wheel pans, both a pinch and a wheel with Cmd or Ctrl have to zoom.
  wheel.mods = e.ctrlKey || e.metaKey ? CMD : 0
}, { capture: true, passive: false })

// The host draws text fields as HTML inputs on top of everything, with one font size. Let their text grow
// with the zoom, in the proportions that `content` in app.blood uses, and cut away what other nodes cover.
const access = document.getElementById('access')
function box(node) {
  const [x, y] = node.style.transform.match(/-?[\d.]+(?=px)/g)?.map(Number) ?? [0, 0]
  return { x, y, r: x + parseFloat(node.style.width), b: y + parseFloat(node.style.height) }
}
// The part of `a` outside of all `covers`, as a CSS shape, or '' if nothing is covered.
function uncovered(a, covers) {
  const hit = covers.filter(c => c.x < a.r && c.r > a.x && c.y < a.b && c.b > a.y)
  if (!hit.length) return ''
  const cuts = (lo, hi, all) => [...new Set([lo, ...all.filter(v => v > lo && v < hi), hi])].sort((p, q) => p - q)
  const xs = cuts(a.x, a.r, hit.flatMap(c => [c.x, c.r])), ys = cuts(a.y, a.b, hit.flatMap(c => [c.y, c.b]))
  let path = 'M0 0'
  for (let i = 1; i < xs.length; i++) for (let j = 1; j < ys.length; j++) {
    const [l, t, r, b] = [xs[i - 1], ys[j - 1], xs[i], ys[j]]
    if (!hit.some(c => c.x <= l && c.r >= r && c.y <= t && c.b >= b)) path += `M${l - a.x} ${t - a.y}H${r - a.x}V${b - a.y}H${l - a.x}Z`
  }
  return `path("${path}")`
}
const observer = new MutationObserver(() => {
  if (!access.querySelector('input')) return
  // Controls are in drawing order: whatever comes later is on top.
  const covers = []
  for (const node of [...access.children].reverse()) {
    const at = box(node)
    if (node.tagName === 'INPUT') {
      const height = at.b - at.y
      node.style.fontSize = `${height * 14 / 32}px`
      node.style.padding = `0 ${height * 8 / 32}px`
      node.style.clipPath = uncovered(at, covers)
    }
    covers.push(at)
  }
  observer.takeRecords() // our own changes
})
observer.observe(access, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] })

await import('./host.js')
if (params.has('bench')) (await import('./bench.js')).run(surface, rounds => reopen(rounds))
