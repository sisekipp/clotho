// Opens a file, then waits, pans, zooms and drags a node for ten seconds each, one input per animation frame.
// "work" is the time Blood, layout, encoding and canvas labels take on the main thread. Zooming happens in
// the next frame, so its work shows up only in the gap.
// "gap" is the time between two animation frames. GPU time shows up only in the gap.
const SECONDS = Number(new URLSearchParams(location.search).get('bench')) || 10

const frame = () => new Promise(requestAnimationFrame)
const p95 = xs => [...xs].sort((a, b) => a - b)[Math.ceil(xs.length * 0.95) - 1]
const mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length

function pointer(surface, type, x, y) {
  surface.dispatchEvent(new PointerEvent(type, {
    bubbles: true, cancelable: true, isPrimary: true, pointerId: 1, pointerType: 'mouse',
    button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y,
  }))
}

async function measure(name, step) {
  const work = [], gaps = []
  let last = await frame()
  const end = last + SECONDS * 1000
  for (let i = 0; last < end; i++) {
    const t0 = performance.now()
    step(i)
    work.push(performance.now() - t0)
    const now = await frame()
    gaps.push(now - last)
    last = now
  }
  const r = { name, frames: gaps.length, workMean: mean(work), workP95: p95(work), gapMean: mean(gaps), gapP95: p95(gaps) }
  for (const k in r) if (typeof r[k] === 'number') r[k] = Math.round(r[k] * 100) / 100
  return r
}

export async function run(surface, reopen) {
  const out = document.getElementById('bench')
  out.hidden = false
  out.textContent = 'Measuring…'
  while (!document.getElementById('access').childElementCount && !surface.querySelector('canvas').width) await frame()
  for (let i = 0; i < 30; i++) await frame()
  const cx = 168 + (innerWidth - 168) / 2, cy = innerHeight - 20
  const results = []

  // Opening a file of 500 nodes and 600 edges, without drawing it.
  const { bytes, times } = reopen(50)
  const file = { bytes, openFirst: times[0], openWorst: Math.max(...times), openMean: mean(times) }

  // A control: frames missed here are not Clotho's doing.
  results.push(await measure('idle', () => {}))

  pointer(surface, 'pointerdown', cx, cy)
  results.push(await measure('pan', i => pointer(surface, 'pointermove', cx + 60 * Math.sin(i / 20), cy + 15 * Math.cos(i / 20))))
  pointer(surface, 'pointerup', cx, cy)

  // The most names on screen: just above the zoom at which they appear.
  const wheel = deltaY => surface.dispatchEvent(new WheelEvent('wheel', { bubbles: true, cancelable: true, clientX: 168 + 20, clientY: 40, deltaY }))
  wheel(-100)
  for (let i = 0; i < 30; i++) await frame()
  pointer(surface, 'pointerdown', cx, cy)
  results.push(await measure('pan with names', i => pointer(surface, 'pointermove', cx + 60 * Math.sin(i / 20), cy + 15 * Math.cos(i / 20))))
  pointer(surface, 'pointermove', cx, cy)
  pointer(surface, 'pointerup', cx, cy)
  wheel(100)

  results.push(await measure('zoom', i => surface.dispatchEvent(new WheelEvent('wheel', {
    bubbles: true, cancelable: true, clientX: cx, clientY: innerHeight / 2, deltaY: i % 40 < 20 ? -8 : 8,
  }))))

  // Node 0 starts at (20, 40) of the canvas, which begins after the sidebar, at zoom 0.2.
  const nx = 168 + 35, ny = 50
  pointer(surface, 'pointerdown', nx, ny)
  results.push(await measure('drag', i => pointer(surface, 'pointermove', nx + 200 + 150 * Math.sin(i / 20), ny + 200)))
  pointer(surface, 'pointerup', nx, ny)

  const report = { agent: navigator.userAgent, size: [innerWidth, innerHeight], dpr: devicePixelRatio, gpu: 'gpu' in navigator, file, results }
  window.benchReport = report
  if (new URLSearchParams(location.search).has('report')) await fetch('/report', { method: 'POST', body: JSON.stringify(report) })
  out.textContent = JSON.stringify(report, null, 1)
}
