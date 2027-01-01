// The thread that the page hangs on. The graph in the editor says how many strands it has, how far it swings
// and which color it is. It runs through a knot beside every headline.
//
// One canvas for the whole window would be simpler. But browsers scroll a page before they ask it for a new
// picture, and on phones the thread then trembled and ran across texts and nodes. So every section has a
// canvas of its own, and the parts meet where two sections do.

const INKS = [[112, 110, 117], [220, 31, 58], [240, 112, 43], [246, 184, 66], [63, 184, 165], [232, 230, 227]];
const TAU = Math.PI * 2, PAUSE = 30, mix = (a, b, u) => a + (b - a) * u;

export function thread(calm) {
  const now = { strands: 5, swing: .45, ink: [...INKS[1]], on: 1 };
  let goal = { ...now, ink: INKS[1] }, ask = null, told = -1, time = 0, last = 0, fresh = true;
  const scale = () => Math.min(1, innerWidth / 1100), line = () => Math.min(1, .55 + innerWidth / 2400);

  const sweep = { canvas: document.querySelector('.sweep'), draw: drawSweep };
  const parts = [sweep, ...[...document.querySelectorAll('[data-knot]')].map((knot, i, all) => {
    const canvas = document.createElement('canvas');
    canvas.className = 'strand';
    canvas.setAttribute('aria-hidden', 'true');
    knot.closest('.words, .scene').append(canvas);
    return { canvas, knot, first: i === 0, button: i === all.length - 1 ? document.querySelector('.start .button') : null, draw: drawStrand };
  })];

  // Only what is in the window is drawn.
  const seen = new IntersectionObserver((list) => {
    for (const e of list) parts.find((p) => p.canvas === e.target).seen = e.isIntersecting;
    fresh = true;
  });
  const sized = new ResizeObserver(() => { for (const p of parts) resize(p); fresh = true; });
  for (const p of parts) { p.g = p.canvas.getContext('2d'); resize(p); seen.observe(p.canvas); sized.observe(p.canvas.parentElement); }

  function resize(p) {
    const dots = Math.min(devicePixelRatio || 1, 2), host = p.canvas.parentElement;
    if (p.knot) {
      // The middle of the room that is left of the headline.
      const room = parseFloat(getComputedStyle(p.knot.parentElement).paddingLeft);
      p.x = p.knot.getBoundingClientRect().left - host.getBoundingClientRect().left - room / 2;
      p.w = Math.ceil(140 * scale() + 20);
      p.canvas.style.left = `${p.x - p.w / 2}px`;
      p.canvas.style.width = `${p.w}px`;
    } else p.w = p.canvas.clientWidth;
    p.h = p.canvas.clientHeight;
    const wide = Math.round(p.w * dots), high = Math.round(p.h * dots);
    // Setting the size empties a canvas, even if it stays the same.
    if (p.canvas.width !== wide || p.canvas.height !== high) { p.canvas.width = wide; p.canvas.height = high; }
    p.dots = dots;
  }

  const count = () => Math.max(1, Math.round(now.strands));
  const ink = (k, n) => `rgba(${now.ink.map(Math.round).join()},${now.on * (1 - .55 * k / n) + (1 - now.on) * .35})`;
  /** How far a strand is beside the middle, `at` a place along the thread. */
  const beside = (at, k, n, wave) =>
    Math.sin(at / 46 + k / n * TAU + time * .5) * (n === 1 ? 0 : 4 + n * 1.9) * scale() + Math.sin(at / wave - time * .7) * now.swing * 38 * scale();

  function drawStrand(p) {
    const { g, w, h } = p, x = w / 2, n = count(), style = getComputedStyle(p.knot);
    const box = p.canvas.getBoundingClientRect(), y = p.knot.getBoundingClientRect().top - box.top + parseFloat(style.lineHeight) * .52;
    const b = p.button?.getBoundingClientRect(), end = b ? b.top - box.top + b.height / 2 : h;
    const hold = (d) => { const u = Math.min(1, Math.max(0, d / 130)); return u * u * (3 - 2 * u); };
    g.lineWidth = 3.4 * line();
    for (let k = n - 1; k >= 0; k--) {
      g.strokeStyle = ink(k, n);
      g.beginPath();
      // The places count from the nearer border, so that the next section goes on where this one stops.
      if (!p.first) for (let at = 0; at <= y; at = at < y ? Math.min(y, at + 8) : y + 1) g.lineTo(x + hold(y - at) * beside(at, k, n, 150), at);
      g.moveTo(x, y);
      for (let at = y; at <= end; at = at < end ? Math.min(end, at + 8) : end + 1) {
        const free = hold(at - y) * (b ? hold(end - at) : 1), turn = b ? Math.max(0, 1 - (end - at) / 60) : 0;
        g.lineTo(x + free * beside(at - h, k, n, 150) + turn * turn * (w / 2), at);
      }
      g.stroke();
    }
    g.lineWidth = 7 * line(); g.strokeStyle = ink(0, 1); g.fillStyle = '#0b0b0d';
    g.beginPath(); g.arc(x, y, 11 * line(), 0, TAU); g.fill(); g.stroke();
  }

  function drawSweep(p) {
    const { g, w, h } = p, n = count(), low = innerWidth <= 960;
    g.lineWidth = 5 * line();
    for (let k = n - 1; k >= 0; k--) {
      g.strokeStyle = ink(k, n);
      g.beginPath();
      for (let x = -10; x <= w + 10; x += 9) {
        const u = Math.max(0, x / w - .42) / .58, rise = u * u * (3 - 2 * u);
        g.lineTo(x, low ? h / 2 + beside(x, k, n, 120) * .8 : h * .78 - rise * h * .5 + beside(x, k, n, 230) * 1.5);
      }
      g.stroke();
    }
  }

  function tell() {
    if (!ask) return;
    const t = ask() >>> 0;
    if (t === told) return;
    told = t; fresh = true;
    goal = t ? { strands: t & 255, swing: (t >> 8 & 255) / 100, ink: INKS[t >> 16 & 255], on: 1 } : { strands: 1, swing: 0, ink: INKS[0], on: 0 };
  }

  function frame(t) {
    requestAnimationFrame(frame);
    // The thread is slow, so half of the pictures are enough.
    if (t - last < PAUSE) return;
    const dt = Math.min(80, t - last) / 1000;
    last = t;
    tell();
    if (calm.matches && !fresh) return;
    fresh = false;
    if (!calm.matches) time += dt;
    const u = calm.matches ? 1 : 1 - Math.exp(-dt * 9);
    for (const key of ['strands', 'swing', 'on']) now[key] = mix(now[key], goal[key], u);
    now.ink = now.ink.map((c, i) => mix(c, goal.ink[i], u));
    for (const p of parts) {
      if (!p.seen) continue;
      p.g.setTransform(p.dots, 0, 0, p.dots, 0, 0);
      p.g.clearRect(0, 0, p.w, p.h);
      p.g.lineJoin = p.g.lineCap = 'round';
      p.draw(p);
    }
  }
  requestAnimationFrame(frame);
  document.fonts?.ready.then(() => { for (const p of parts) resize(p); fresh = true; });
  return { follow(f) { ask = f; } };
}
