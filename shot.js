// Uses the example a little and sends pictures of what its canvases show, in the frame that drew them.
const who = new URLSearchParams(location.search).get('who') ?? 'browser'
const surface = document.getElementById('surface')
const frame = () => new Promise(requestAnimationFrame)
const wait = async n => { for (let i = 0; i < n; i++) await frame() }
const wheel = deltaY => surface.dispatchEvent(new WheelEvent('wheel', { bubbles: true, cancelable: true, ctrlKey: true, clientX: 580, clientY: 230, deltaY }))
const adapter = await navigator.gpu?.requestAdapter()
async function shot(name) {
  for (let i = 0; i < 8; i++) { wheel(i % 2 ? 1 : -1); await frame() }
  const r = surface.getBoundingClientRect(), s = devicePixelRatio
  const c = Object.assign(document.createElement('canvas'), { width: r.width * s, height: r.height * s }), g = c.getContext('2d')
  const parts = [`${name}: ${globalThis.copies} copies so far`]
  for (const x of surface.querySelectorAll('canvas')) {
    const b = x.getBoundingClientRect(), style = getComputedStyle(x)
    parts.push(`${x.id || '-'} ${x.width}x${x.height}${style.display === 'none' ? ' hidden' : ''}`)
    if (x.width && x.height && style.display !== 'none') g.drawImage(x, (b.x - r.x) * s, (b.y - r.y) * s, b.width * s, b.height * s)
  }
  const blob = await new Promise(done => c.toBlob(done))
  await fetch(`/shot?name=${who}-${name}`, { method: 'POST', body: blob })
  return parts
}
const error = () => document.getElementById('error').textContent
await wait(150)
const parts = await shot('start')
const more = []
// A node below the minimap: here shapes cover texts.
const at = (type, x, y) => surface.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, isPrimary: true, pointerId: 1, pointerType: 'mouse', button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y }))
at('pointerdown', 570, 212); await wait(3)
for (let i = 1; i <= 10; i++) { at('pointermove', 570 + (innerWidth - 190 - 570) * i / 10, 212 + (innerHeight - 100 - 212) * i / 10); await frame() }
at('pointerup', innerWidth - 190, innerHeight - 100); await wait(5)
more.push((await shot('covered'))[0])
for (let i = 0; i < 6; i++) { wheel(-10); await frame() }
await shot('near')
for (let i = 0; i < 30; i++) { wheel(10); await frame() }
await shot('far')
await fetch('/report', { method: 'POST', body: JSON.stringify({ agent: navigator.userAgent, webgpu: !!adapter, info: adapter?.info?.vendor ?? null, dpr: devicePixelRatio, parts, more, error: error() }) })
document.title = 'Clotho: pictures sent'
