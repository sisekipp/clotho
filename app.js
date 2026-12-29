// Browsers report a trackpad pinch as a wheel event with Ctrl held, which Blood's host ignores.
// Stop the page from zooming and hand the event on without Ctrl. This runs first (capture phase).
const PINCH_GAIN = 2.2
const surface = document.getElementById('surface')
window.addEventListener('wheel', e => {
  if (!e.ctrlKey || !surface.contains(e.target)) return
  e.preventDefault()
  e.stopImmediatePropagation()
  surface.dispatchEvent(new WheelEvent('wheel', {
    bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY,
    deltaX: 0, deltaY: e.deltaY * PINCH_GAIN, deltaMode: e.deltaMode,
  }))
}, { capture: true, passive: false })

await import('./host.js')
if (new URLSearchParams(location.search).has('bench')) (await import('./bench.js')).run(surface)
