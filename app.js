// Starts Blood's browser host and adds what it leaves out for a node canvas: modifier keys with the
// pointer, Delete, Backspace and shortcuts, and pinching. All of it sits in front of the unchanged host.
const MOVE = 3, DOWN = 4, UP = 5, SCROLL = 6, KEY = 7 // event kinds of ui.engine
const CMD = 1, SHIFT = 2, ALT = 4, CTRL = 8 // its modifier bits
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
const instantiate = WebAssembly.instantiate
WebAssembly.instantiate = async (...args) => {
  const { module, instance } = await instantiate.apply(WebAssembly, args)
  const own = instance.exports
  const exports = { ...own }
  exports.step_surface = (handle, now, kind, mods, ...rest) => {
    const held = kind === MOVE || kind === DOWN || kind === UP ? pointerMods : kind === KEY ? keyMods : 0
    let done = own.step_surface(handle, now, kind, mods | held, ...rest)
    if (kind === MOVE && scroll) {
      const [dx, dy] = scroll
      scroll = null
      // Blood counts in 16ths of a point, and in the direction that the content moves.
      done = own.step_surface(handle, now, SCROLL, 0, Math.round(-dx * 16), Math.round(-dy * 16), ...rest.slice(2))
    }
    surface.classList.toggle('light', !own.state_dark(handle))
    return done
  }
  if (params.has('bench')) exports.open_surface = own.open_large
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

const isText = node => node?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(node?.tagName)
// The host forwards only keys whose name is a single character. These are the codes of `ui.engine`.
const NAMED = { Backspace: '\x7f', Delete: '\uF728' }

window.addEventListener('keydown', e => {
  if (passing || e.defaultPrevented || e.isComposing || isText(e.target)) return
  const mods = modsOf(e)
  const letter = (mods & ~SHIFT) === CMD && /^[az]$/i.test(e.key) ? e.key.toLowerCase() : null
  const key = letter ?? (mods === 0 ? NAMED[e.key] : null)
  if (!key) return
  keyMods = mods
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
      scroll = [w.x, w.y]
      pass(new PointerEvent('pointermove', { bubbles: true, isPrimary: true, pointerId, clientX: w.at[0], clientY: w.at[1] }))
      scroll = null
    })
  }
  wheel.x += e.deltaX * gain
  wheel.y += e.deltaY * gain
  wheel.at = [e.clientX, e.clientY]
}, { capture: true, passive: false })

// The host draws text fields as HTML inputs of one font size. Let their text grow with the zoom, in the
// proportions that `content` in app.blood uses.
new MutationObserver(changes => {
  for (const { target } of changes) {
    const height = target.tagName === 'INPUT' && parseFloat(target.style.height)
    if (height && target.dataset.height !== `${height}`) {
      target.dataset.height = height
      target.style.fontSize = `${height * 14 / 32}px`
      target.style.padding = `0 ${height * 8 / 32}px`
    }
  }
}).observe(document.getElementById('access'), { subtree: true, attributes: true, attributeFilter: ['style'] })

await import('./host.js')
if (params.has('bench')) (await import('./bench.js')).run(surface)
