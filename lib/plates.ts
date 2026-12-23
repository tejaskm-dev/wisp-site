/** Big pictures, held ready.
 *  A browser keeps a large moving <img> as many small tiles, throws them away once they are off screen and repaints them when
 *  they return. In a fast scroll that repaint comes late and leaves holes. Here each big picture is painted once, off to the
 *  side, into a canvas of its own that takes the <img>'s place while its scene is near. Any trouble, and the <img> simply stays. */
type Plate = { canvas?: HTMLCanvasElement; want: boolean }
const plates = new Map<HTMLImageElement, Plate>()
/** A picture that covers its box is wider than the box when the box is tall. */
const width = (el: HTMLElement, shape: number) => Math.ceil(Math.max(el.offsetWidth, el.offsetHeight * shape) * Math.min(devicePixelRatio || 1, 3))

// One at a time, a frame apart, so getting a scene ready never holds up the scroll. Twins (a cloud and its mirror) share one decoded picture.
let line: Promise<unknown> = Promise.resolve(), waiting = 0
const decoded = new Map<string, Promise<ImageBitmap>>()
const frame = () => new Promise<void>((done) => { requestAnimationFrame(() => setTimeout(done)); setTimeout(done, 60) })
const decode = (url: string) => {
  let picture = decoded.get(url)
  if (!picture) { picture = fetch(url, { cache: 'force-cache' }).then((r) => r.blob()).then((b) => createImageBitmap(b)); decoded.set(url, picture) }
  return picture
}
function queue(img: HTMLImageElement, plate: Plate) {
  waiting++
  line = line.then(async () => {
    if (plate.want) { await paint(img, plate); await frame() } else plates.delete(img)
    if (--waiting) return
    for (const picture of decoded.values()) picture.then((p) => p.close(), () => {})
    decoded.clear()
  })
}

async function paint(img: HTMLImageElement, plate: Plate) {
  try {
    img.loading = 'eager'
    await img.decode()
    const picture = await decode(img.currentSrc)
    const need = width(img, picture.width / picture.height)
    if (!plate.want || !need || !img.isConnected) { plates.delete(img); return }
    const canvas = document.createElement('canvas')
    canvas.className = img.className
    if (img.alt) { canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', img.alt) } else canvas.setAttribute('aria-hidden', 'true')
    canvas.width = Math.min(picture.width, need); canvas.height = Math.round(picture.height * canvas.width / picture.width)
    const ctx = canvas.getContext('2d', { alpha: !img.hasAttribute('data-solid') })!
    ctx.imageSmoothingQuality = 'high'; ctx.drawImage(picture, 0, 0, canvas.width, canvas.height)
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
    const plate = { want: true }; plates.set(img, plate); queue(img, plate)
  })
}
export function release(root: Element | null | undefined) { if (root) [...plates.keys()].filter((img) => inside(img, root)).forEach(drop) }
/** A window that grew needs sharper copies. */
export function sharpen() {
  for (const [img, { canvas }] of [...plates]) if (canvas && canvas.offsetWidth && width(canvas, canvas.width / canvas.height) > canvas.width * 1.1 && canvas.width < 2400) { const root = canvas.parentElement; drop(img); hold(root) }
}
/** The same for everything outside the home walk. Phones and tablets are left to their browser, which has less memory to give. */
export function watchPlates() {
  if (!matchMedia('(min-width: 1021px) and (pointer: fine)').matches) return () => {}
  const boxes = new Set([...document.querySelectorAll('img[data-plate]')].filter((m) => !m.closest('.journey, .loader')).map((m) => m.parentElement!))
  const near = new IntersectionObserver((all) => all.forEach((e) => { if (e.isIntersecting) hold(e.target) }), { rootMargin: '90% 0px' })
  const far = new IntersectionObserver((all) => all.forEach((e) => { if (!e.isIntersecting) release(e.target) }), { rootMargin: '220% 0px' })
  boxes.forEach((b) => { near.observe(b); far.observe(b) })
  let grew = 0; const resized = () => { clearTimeout(grew); grew = window.setTimeout(sharpen, 400) }
  addEventListener('resize', resized)
  return () => { near.disconnect(); far.disconnect(); clearTimeout(grew); removeEventListener('resize', resized); boxes.forEach((b) => release(b)) }
}
