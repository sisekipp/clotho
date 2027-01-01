// The thread that the page hangs on. The graph in the editor says how many strands it has, how far it swings
// and which color it is. It runs through a knot beside every headline.

const INKS = [[112, 110, 117], [220, 31, 58], [240, 112, 43], [246, 184, 66], [63, 184, 165], [232, 230, 227]];
const TAU = Math.PI * 2, mix = (a, b, u) => a + (b - a) * u;

export function thread(canvas, calm) {
  const g = canvas.getContext('2d'), knots = [...document.querySelectorAll('[data-knot]')];
  const button = document.querySelector('.start .button');
  let goal = { strands: 5, swing: .45, ink: INKS[1], on: 1 }, ask = null, told = -1;
  const now = { strands: 5, swing: .45, ink: [...INKS[1]], on: 1 };
  // How much more than the window is drawn above and below, for browsers that scroll before they ask for a picture.
  const MORE = 160;
  let w = 0, h = 0, dots = 1, drawn = '', top = 0;

  function resize() {
    dots = Math.min(devicePixelRatio || 1, 2);
    w = document.documentElement.clientWidth; h = innerHeight;
    const wide = Math.round(w * dots), high = Math.round((h + 2 * MORE) * dots);
    if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; }
    canvas.style.width = `${w}px`; canvas.style.height = `${h + 2 * MORE}px`;
    drawn = '';
  }

  /** The places that the thread runs through, in the window as it is scrolled now. */
  function places() {
    const top = -scrollY, narrow = w <= 960;
    const all = narrow
      ? [[-30, top + h * .47], [w * .6, top + h * .5], [w + 50, top + h * .78]]
      : [[-40, top + h * .9], [w * .42, top + h * .9], [w + 60, top + h * .66]];
    for (const k of knots) {
      const r = k.getBoundingClientRect(), room = parseFloat(getComputedStyle(k.parentElement).paddingLeft);
      all.push([r.left - room * .5, r.top + parseFloat(getComputedStyle(k).lineHeight) * .52, true]);
    }
    const b = button.getBoundingClientRect();
    all.push([b.left - 6, b.top + b.height / 2, false, true]);
    return all;
  }

  function strand(a, b, i, k, count, time) {
    // Leaves downward, arrives from above. The first two are the sweep below the title.
    const flat = i < 2, last = b[3];
    const reach = flat ? Math.abs(b[0] - a[0]) * .5 : Math.max(60, Math.min(Math.abs(b[1] - a[1]) * .5, h * .7));
    const c = flat ? [a[0] + reach, a[1]] : [a[0], a[1] + reach], d = flat ? [b[0] - reach, b[1]] : last ? [b[0] - 70, b[1]] : [b[0], b[1] - reach];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]), parts = Math.ceil(Math.min(260, Math.max(24, long / 9)));
    const scale = Math.min(1, w / 1100), turn = k / count * TAU;
    const wide = count === 1 ? 0 : (4 + count * 1.9) * (flat ? 1.5 : 1) * scale;
    const far = now.swing * (flat ? 120 : 38) * scale;
    g.beginPath();
    for (let n = 0; n <= parts; n++) {
      const u = n / parts, v = 1 - u, p = v * v * v, q = 3 * v * v * u, r = 3 * v * u * u, s = u * u * u;
      const x = p * a[0] + q * c[0] + r * d[0] + s * b[0], y = p * a[1] + q * c[1] + r * d[1] + s * b[1];
      const at = u * long, hold = Math.min(1, at / 130, (long - at) / 130), ease = hold * hold * (3 - 2 * hold);
      // Below the title, the waves go by the place in the window, so that the two parts of the sweep are one.
      const free = flat ? .8 : ease, way = flat ? x : at;
      const off = free * (Math.sin(way / 46 + turn + time * .5) * wide + Math.sin(way / (flat ? 230 : 150) - time * .7) * far);
      if (flat) g.lineTo(x, y + off); else g.lineTo(x + off, y);
    }
    g.stroke();
  }

  function draw(time) {
    const all = places();
    // Whole pixels, and not past the end of the page, which would become longer.
    top = Math.round(Math.max(0, Math.min(scrollY - MORE, document.body.offsetHeight - h - 2 * MORE)) * dots) / dots;
    canvas.style.transform = `translateY(${top}px)`;
    g.setTransform(dots, 0, 0, dots, 0, 0);
    g.clearRect(0, 0, w, h + 2 * MORE);
    g.translate(0, scrollY - top);
    g.lineJoin = g.lineCap = 'round';
    const count = Math.max(1, Math.round(now.strands)), color = now.ink.map(Math.round).join();
    const scale = Math.min(1, .55 + w / 2400);
    for (let i = 0; i + 1 < all.length; i++) {
      const [a, b] = [all[i], all[i + 1]];
      // From the right edge back to the first headline, it runs outside of the window.
      if (i === 2 || Math.max(a[1], b[1]) < -MORE - 200 || Math.min(a[1], b[1]) > h + MORE + 200) continue;
      for (let k = count - 1; k >= 0; k--) {
        g.strokeStyle = `rgba(${color},${now.on * (1 - .55 * k / count) + (1 - now.on) * .35})`;
        g.lineWidth = (i < 2 ? 5 : 3.4) * scale;
        strand(a, b, i, k, count, time);
      }
    }
    for (const [x, y, knot] of all) {
      if (!knot || y < -MORE - 40 || y > h + MORE + 40) continue;
      g.lineWidth = 7 * scale; g.strokeStyle = `rgb(${color})`; g.fillStyle = '#0b0b0d';
      g.beginPath(); g.arc(x, y, 11 * scale, 0, TAU); g.fill(); g.stroke();
    }
  }

  function tell() {
    if (!ask) return;
    const t = ask() >>> 0;
    if (t === told) return;
    told = t;
    goal = t ? { strands: t & 255, swing: (t >> 8 & 255) / 100, ink: INKS[t >> 16 & 255], on: 1 } : { strands: 1, swing: 0, ink: INKS[0], on: 0 };
  }

  let last = 0, time = 0;
  function frame(t) {
    const dt = Math.min(50, t - last) / 1000;
    last = t;
    tell();
    if (!calm.matches) time += dt;
    const u = calm.matches ? 1 : 1 - Math.exp(-dt * 9);
    for (const key of ['strands', 'swing', 'on']) now[key] = mix(now[key], goal[key], u);
    now.ink = now.ink.map((c, i) => mix(c, goal.ink[i], u));
    // Without motion, a new picture is needed only if something else has changed.
    const state = calm.matches ? [scrollY, w, h, document.body.scrollHeight, told].join() : '';
    if (!calm.matches || state !== drawn) { draw(time); drawn = state; }
    requestAnimationFrame(frame);
  }
  addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
  return { follow(f) { ask = f; } };
}
