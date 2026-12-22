/** Big pictures, held ready.
 *  A browser keeps a large moving <img> as many small tiles, throws them away once they are off screen and repaints them when
 *  they return. In a fast scroll that repaint comes late and leaves holes. Here each big picture is painted once, off to the
 *  side, into a canvas of its own that takes the <img>'s place while its scene is near. Any trouble, and the <img> simply stays. */
type Plate = { canvas?: HTMLCanvasElement; want: boolean }
const plates = new Map<HTMLImageElement, Plate>()
const width = (el: HTMLElement) => Math.ceil(el.offsetWidth * Math.min(devicePixelRatio || 1, 3))

async function paint(img: HTMLImageElement, plate: Plate) {
  try {
    img.loading = 'eager'
    await img.decode()
    const picture = await createImageBitmap(await (await fetch(img.currentSrc, { cache: 'force-cache' })).blob())
    const need = width(img)
    if (!plate.want || !need || !img.isConnected) { picture.close(); plates.delete(img); return }
    const canvas = document.createElement('canvas')
    canvas.className = img.className
    if (img.alt) { canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', img.alt) } else canvas.setAttribute('aria-hidden', 'true')
    canvas.width = Math.min(picture.width, need); canvas.height = Math.round(picture.height * canvas.width / picture.width)
    const ctx = canvas.getContext('2d', { alpha: !img.hasAttribute('data-solid') })!
    ctx.imageSmoothingQuality = 'high'; ctx.drawImage(picture, 0, 0, canvas.width, canvas.height); picture.close()
    canvas.addEventListener('contextlost', () => drop(img))
    plate.canvas = canvas; img.replaceWith(canvas)
  } catch { plates.delete(img) }
}
function drop(img: HTMLImageElement) {
  const plate = plates.get(img); if (!plate) return
  plate.want = false
  if (plate.canvas) { plate.canvas.replaceWith(img); plate.canvas.width = plate.canvas.height = 0; plates.delete(img) }
}
const inside = (img: HTMLImageElement, root: Element) => root.contains(plates.get(img)?.canvas ?? img)

export function hold(root: Element | null | undefined) {
  root?.querySelectorAll<HTMLImageElement>('img[data-plate]').forEach((img) => {
    const had = plates.get(img); if (had) { had.want = true; return }
    const plate = { want: true }; plates.set(img, plate); void paint(img, plate)
  })
}
export function release(root: Element | null | undefined) { if (root) [...plates.keys()].filter((img) => inside(img, root)).forEach(drop) }
/** A window that grew needs sharper copies. */
export function sharpen() {
  for (const [img, { canvas }] of [...plates]) if (canvas && canvas.offsetWidth && width(canvas) > canvas.width * 1.1 && canvas.width < 2400) { const root = canvas.parentElement; drop(img); hold(root) }
}
