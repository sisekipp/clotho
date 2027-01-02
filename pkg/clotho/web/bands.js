// Reduces the number of drawing layers ("bands") in a frame, without changing the picture.
//
// WebGPU draws the shapes, a 2D canvas draws the text. If a shape comes after a text, the host copies the
// whole WebGPU canvas into the text canvas, once per band. Blood starts a new band when a shape seems to
// cover an earlier text, but it remembers only 16 boxes per band and merges the others into them. With
// hundreds of nodes that finds overlaps where there are none. Here every shape gets the lowest band that
// keeps it above everything it really covers, and every text the highest that keeps it below everything
// that covers it. If no shape covers a text, all texts end up above all shapes, and nothing is copied.
import { STRIDE, QUAD, RUN, STROKE, CLIP, STROKE_KIND, QUAD_CLIP_INDEX, QUAD_OVERLAY, RUN_BANDED, RUN_CLIP_INDEX, RUN_OVERLAY, NO_CLIP } from './abi.js'

const QUADS = 0, STROKES = 1, RUNS = 2 // the order inside a band
const CELL = 96 // side of the squares that boxes are looked up by, in points

let size = 0
let bands, kinds, index, flagsAt, left, top, right, bottom
function reserve(n) {
  if (n <= size) return
  size = Math.max(n, size * 2, 1024)
  bands = new Uint8Array(size)
  kinds = new Uint8Array(size)
  index = new Uint32Array(size)
  flagsAt = new Uint32Array(size)
  left = new Float32Array(size)
  top = new Float32Array(size)
  right = new Float32Array(size)
  bottom = new Float32Array(size)
}

/// Rewrites the bands of a frame in `buffer`. Each plane is `{ ptr, count }` in the layout of `abi.js`.
export function settle(buffer, quads, strokes, runs, clips) {
  if (!runs.count || !(quads.count || strokes.count)) return
  const data = new DataView(buffer)
  const u32 = p => data.getUint32(p, true), f32 = p => data.getFloat32(p, true)
  reserve(quads.count + strokes.count + runs.count)

  let n = 0
  const add = (kind, i, at, band, x0, y0, x1, y1) => {
    kinds[n] = kind; index[n] = i; flagsAt[n] = at; bands[n] = band
    left[n] = x0; top[n] = y0; right[n] = x1; bottom[n] = y1
    n++
  }
  // Cuts the last box to a clip rectangle. An empty one with zero size does not clip.
  const cut = p => {
    const x = f32(p), y = f32(p + 4), w = f32(p + 8), h = f32(p + 12)
    if (!(w > 0 && h > 0)) return
    const i = n - 1
    left[i] = Math.max(left[i], x); top[i] = Math.max(top[i], y)
    right[i] = Math.min(right[i], x + w); bottom[i] = Math.min(bottom[i], y + h)
  }
  const cutSlot = slot => { if (slot < clips.count) cut(clips.ptr + slot * STRIDE.clip + CLIP.rect) }

  for (const overlay of [false, true]) {
    n = 0
    let lowestText = 256, highestShape = 0
    for (let i = 0, p = quads.ptr; i < quads.count; i++, p += STRIDE.quad) {
      const flags = u32(p + QUAD.flags)
      if (((flags & QUAD_OVERLAY) !== 0) !== overlay) continue
      const band = flags >>> 8 & 255, x = f32(p + QUAD.rect), y = f32(p + QUAD.rect + 4)
      highestShape = Math.max(highestShape, band)
      add(QUADS, i, p + QUAD.flags, band, x, y, x + f32(p + QUAD.rect + 8), y + f32(p + QUAD.rect + 12))
      if (flags & QUAD_CLIP_INDEX) cutSlot(flags >>> 16)
      else cut(p + QUAD.clip)
    }
    for (let i = 0, p = strokes.ptr; i < strokes.count; i++, p += STRIDE.stroke) {
      const flags = u32(p + STROKE.meta + 8)
      if (((flags & QUAD_OVERLAY) !== 0) !== overlay) continue
      const band = flags >>> 8 & 255, pad = f32(p + STROKE.endW + 8) + 2
      const x0 = f32(p + STROKE.ctrl), y0 = f32(p + STROKE.ctrl + 4), x1 = f32(p + STROKE.ctrl + 8), y1 = f32(p + STROKE.ctrl + 12)
      const x2 = f32(p + STROKE.endW), y2 = f32(p + STROKE.endW + 4)
      highestShape = Math.max(highestShape, band)
      if (u32(p + STROKE.meta + 12) === STROKE_KIND.arc) {
        const r = x2 + pad // an arc stores its center and radius
        add(STROKES, i, p + STROKE.meta + 8, band, x0 - r, y0 - r, x0 + r, y0 + r)
      } else {
        add(STROKES, i, p + STROKE.meta + 8, band, Math.min(x0, x1, x2) - pad, Math.min(y0, y1, y2) - pad,
          Math.max(x0, x1, x2) + pad, Math.max(y0, y1, y2) + pad)
      }
      const slot = u32(p + STROKE.meta)
      if (slot !== NO_CLIP) cutSlot(slot)
    }
    for (let i = 0, p = runs.ptr; i < runs.count; i++, p += STRIDE.run) {
      const align = data.getUint8(p + RUN.align)
      if (((align & RUN_OVERLAY) !== 0) !== overlay || !data.getUint16(p + RUN.sizeMilli, true)) continue
      const indexed = (align & RUN_CLIP_INDEX) !== 0, banded = indexed && (align & RUN_BANDED) !== 0
      const band = banded ? u32(p + RUN.clip + 4) & 255 : 0
      const x = f32(p + RUN.rect) + f32(p + RUN.shift), y = f32(p + RUN.rect + 4) + f32(p + RUN.shift + 4)
      lowestText = Math.min(lowestText, band)
      add(RUNS, i, p + RUN.clip + 4, band, x, y, x + f32(p + RUN.rect + 8), y + f32(p + RUN.rect + 12))
      if (!indexed) cut(p + RUN.clip)
      else if (u32(p + RUN.clip) !== NO_CLIP) cutSlot(u32(p + RUN.clip))
    }
    // Without a shape above a text the host needs no copies.
    if (highestShape > lowestText) place(data)
  }

  function place(data) {
    // Drawing order: by band, then by kind, then as listed. `add` listed them by kind already.
    const first = new Uint32Array(257)
    for (let i = 0; i < n; i++) first[bands[i] + 1]++
    for (let b = 1; b < 257; b++) first[b] += first[b - 1]
    const order = new Uint32Array(n)
    for (let i = 0; i < n; i++) order[first[bands[i]]++] = i

    const cells = new Map()
    const around = (i, visit) => {
      const x0 = left[i], y0 = top[i], x1 = right[i], y1 = bottom[i]
      if (!(x1 > x0 && y1 > y0)) return
      const cx1 = Math.floor(x1 / CELL), cy1 = Math.floor(y1 / CELL)
      for (let cy = Math.floor(y0 / CELL); cy <= cy1; cy++) for (let cx = Math.floor(x0 / CELL); cx <= cx1; cx++) visit(cy * 65536 + cx)
    }
    const covers = (i, j) => left[i] < right[j] && right[i] > left[j] && top[i] < bottom[j] && bottom[i] > top[j]
    const change = (i, band) => {
      bands[i] = band
      const flags = u32(flagsAt[i])
      if (kinds[i] === RUNS) data.setUint32(flagsAt[i], (flags & ~255) | band, true)
      else data.setUint32(flagsAt[i], (flags & ~0xff00) | band << 8, true)
    }

    // A text without a clip may come without a band. Then four zeros stand where the band belongs.
    const roomForBand = i => {
      const clip = flagsAt[i] - 4, align = clip - RUN.clip + RUN.align, bits = data.getUint8(align)
      if (bits & RUN_CLIP_INDEX) return (bits & RUN_BANDED) !== 0
      if (u32(clip) || u32(clip + 4) || u32(clip + 8) || u32(clip + 12)) return false
      data.setUint8(align, bits | RUN_CLIP_INDEX | RUN_BANDED)
      data.setUint32(clip, NO_CLIP, true)
      return true
    }

    let highest = 0 // the last band with a shape
    for (const i of order) {
      const kind = kinds[i]
      let band = 0
      around(i, key => {
        const cell = cells.get(key)
        if (!cell) { cells.set(key, [i]); return }
        for (const j of cell) {
          if (bands[j] < band || !covers(i, j)) continue
          const above = kinds[j] < kind || (kinds[j] === kind && index[j] < index[i])
          band = Math.max(band, bands[j] + (above ? 0 : 1))
        }
        cell.push(i)
      })
      // Never above Blood's own band, which is a correct one. What is cut away completely keeps its band.
      if (right[i] > left[i] && bottom[i] > top[i] && band < bands[i]) change(i, band)
      if (kind !== RUNS) highest = Math.max(highest, bands[i])
    }

    // From the last text to the first, so that the texts above one have their band already.
    const rank = new Uint32Array(n)
    for (let k = 0; k < n; k++) rank[order[k]] = k
    for (let k = n - 1; k >= 0; k--) {
      const i = order[k]
      if (kinds[i] !== RUNS || !roomForBand(i)) continue
      let band = highest
      around(i, key => {
        for (const j of cells.get(key)) {
          if (rank[j] <= k || bands[j] > band || !covers(i, j)) continue
          // In the same band texts come after shapes, and in the order of the list.
          band = Math.min(band, kinds[j] === RUNS && index[j] > index[i] ? bands[j] : bands[j] - 1)
        }
      })
      if (band > bands[i]) change(i, band)
    }
  }
}
