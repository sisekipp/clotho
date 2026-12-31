// What only this example needs from the page: files, light and dark, announcements, and measuring.
import { start } from './clotho.js'

const params = new URLSearchParams(location.search)
const surface = document.getElementById('surface'), said = document.getElementById('said')
const SAVE = 1, OPEN = 2 // results of `take_wanted` in surface.blood
const bench = params.has('bench')

const program = await start({
  open: bench ? (exports, ...size) => exports.open_large(...size) : undefined,
  settle: !params.has('bands'),
  after(program) {
    const { exports, handle } = program
    surface.classList.toggle('light', !exports.state_dark(handle))
    const wanted = exports.take_wanted(handle)
    if (wanted === SAVE) download(program.text('write_file'))
    if (wanted === OPEN) picker.click()
    speak(program.text('take_said'))
  },
})

function download(text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  Object.assign(document.createElement('a'), { href: url, download: 'graph.json' }).click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

const picker = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json' })
picker.addEventListener('change', async () => {
  const [file] = picker.files
  picker.value = '' // so that the same file can be opened again
  if (!file) return
  program.send('open_file', new Uint8Array(await file.arrayBuffer()))
  program.refresh()
})

// What Clotho announces goes into a live region of the page. Screen readers stay silent if the text is the
// same as before, so it is empty for a moment.
function speak(text) {
  if (!text) return
  said.textContent = ''
  setTimeout(() => said.textContent = text, 50)
}

if (bench) {
  // Reads the graph's own file `rounds` times and returns the milliseconds of each.
  const reopen = rounds => {
    const bytes = new TextEncoder().encode(program.text('write_file')), times = []
    for (let i = 0; i < rounds; i++) {
      const t0 = performance.now()
      program.send('open_file', bytes)
      times.push(performance.now() - t0)
    }
    return { bytes: bytes.length, times }
  }
  (await import('./bench.js')).run(surface, reopen)
}
