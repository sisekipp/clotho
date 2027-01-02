// ?fix=2d hides WebGPU. ?fix=flush makes a 2D canvas finish drawing right after it copied a WebGPU canvas.
const fix = new URLSearchParams(location.search).get('fix')
if (fix === '2d') Object.defineProperty(navigator, 'gpu', { value: undefined, configurable: true })
{
  const draw = CanvasRenderingContext2D.prototype.drawImage
  globalThis.copies = 0
  CanvasRenderingContext2D.prototype.drawImage = function (source, ...rest) {
    draw.call(this, source, ...rest)
    if (source.id !== 'back' && source.id !== 'overlay') return
    globalThis.copies++
    if (fix === 'flush') this.getImageData(0, 0, 1, 1)
  }
}
