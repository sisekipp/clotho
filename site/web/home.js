// The start page: brings the editor to life, and gives every chapter its graph.
import { thread } from './thread.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const page = document.documentElement.classList, surface = document.getElementById('surface');
const chapters = [...document.querySelectorAll('.chapter')], story = document.querySelector('.story');
const MANY = 4, FLIGHT = 1500;
const look = thread(document.getElementById('thread'), calm);

// The wheel belongs to the page. Only with Ctrl or Cmd, and for a pinch, it zooms the editor. This has to
// stand here before clotho.js, which otherwise takes every wheel over the canvas.
addEventListener('wheel', (e) => { if (surface.contains(e.target) && !e.ctrlKey && !e.metaKey) e.stopImmediatePropagation(); }, { capture: true });

let program, now = 0, wanted = 0, seen = true, flown = false, flight = 0, turn = 0;
const size = () => [surface.clientWidth, surface.clientHeight];
const ask = (name, ...rest) => program.exports[`site_${name}`](program.handle, ...rest);

function show(graph) {
  wanted = graph;
  if (!program) return;
  const mine = ++turn;
  if (graph === now) { surface.classList.remove('away'); return; }
  surface.classList.add('away');
  setTimeout(() => {
    if (mine !== turn) return;
    land();
    now = graph;
    ask('show', graph, ...size(), calm.matches);
    program.refresh();
    surface.classList.remove('away');
    if (graph === MANY && !flown) { flown = true; setTimeout(() => { if (now === MANY) fly(false); }, calm.matches ? 0 : 700); }
  }, calm.matches ? 0 : 160);
}

/** Lets the 500 nodes fly into layers or into the face. */
function fly(arrange) {
  land();
  if (now !== MANY || !ask('fly', arrange)) return;
  const begin = performance.now();
  const step = (t) => {
    const u = calm.matches ? 1 : Math.min(1, Math.max(0, (t - begin) / FLIGHT));
    ask('step', u, ...size());
    program.refresh();
    flight = u < 1 ? requestAnimationFrame(step) : 0;
  };
  flight = requestAnimationFrame(step);
}
function land() {
  if (!flight) return;
  cancelAnimationFrame(flight);
  flight = 0;
  ask('step', 1, ...size());
}

for (const button of document.querySelectorAll('[data-do]')) {
  button.addEventListener('click', () => {
    if (!program) return;
    if (button.dataset.do !== 'undo') { fly(button.dataset.do === 'arrange'); return; }
    land();
    ask('undo', ...size());
    program.refresh();
  });
}

// The chapter in the middle of the window is the one that counts.
function where() {
  const middle = innerHeight / 2;
  const here = chapters.findLast((c) => c.getBoundingClientRect().top <= middle) ?? chapters[0];
  if (!here.classList.contains('here')) for (const c of chapters) c.classList.toggle('here', c === here);
  if (+here.dataset.graph !== wanted) show(+here.dataset.graph);
}
addEventListener('scroll', where, { passive: true });
where();

// While nobody can see the editor, nothing in it moves.
new IntersectionObserver(([e]) => {
  if (seen === e.isIntersecting) return;
  seen = e.isIntersecting;
  if (program) { ask('show', now, ...size(), calm.matches || !seen); program.refresh(); }
}).observe(story);

// A finger scrolls the page until somebody asks for the editor.
const gate = document.querySelector('.gate'), leave = document.querySelector('.leave');
function closed(on) { gate.hidden = !on; leave.hidden = on; }
gate.addEventListener('click', () => closed(false));
leave.addEventListener('click', () => closed(true));

const said = document.getElementById('said');
function speak(text) {
  if (!text) return;
  said.textContent = '';
  setTimeout(() => { said.textContent = text; }, 50);
}

try {
  // The host of Blood does not say when its file is missing.
  if (!(await fetch('./surface.wasm', { method: 'HEAD' })).ok) throw new Error('surface.wasm is missing');
  const { start } = await import('./clotho.js');
  let area = '';
  program = await start({
    // Lines flickered in Firefox, and the host copies the picture of WebGPU while it is still being drawn. Canvas 2D needs no copies.
    webgpu: !navigator.userAgent.includes('Firefox/'),
    after(p) {
      speak(p.text('take_said'));
      // Another size needs another view. The next frame shows it, because this one is being drawn.
      if (area === size().join()) return;
      area = size().join();
      requestAnimationFrame(() => { ask('fit', ...size()); p.refresh(); });
    },
  });
  // The host of Blood opens the program a moment later.
  await new Promise((done, fail) => {
    const end = performance.now() + 20000;
    const wait = () => (program.handle ? done() : performance.now() > end ? fail(new Error('the editor did not start')) : setTimeout(wait, 30));
    wait();
  });
  look.follow(() => ask('thread'));
  if (matchMedia('(hover: none)').matches) closed(true);
  ask('show', 0, ...size(), calm.matches);
  program.refresh();
  if (wanted !== now) show(wanted);
} catch (why) {
  console.warn(why);
  program = undefined;
  page.add('no-live');
  surface.hidden = true;
  surface.style.display = 'none';
  document.querySelector('.still').hidden = false;
}
