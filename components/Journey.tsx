'use client'
import { createContext, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { art } from '@/lib/art'
import { goTo, placeOf, scroller } from '@/lib/scroll'
import { hold, release, sharpen } from '@/lib/plates'
import { Petals, Strip } from './Stage'

/** 'walk': the scenes share one view and dissolve into each other. 'flow': they follow each other down the page. */
export type Mode = 'walk' | 'flow' | null
export const JourneyMode = createContext<Mode>('flow')
const WALK = '(min-width: 761px) and (min-aspect-ratio: 1/1) and (min-height: 560px) and (prefers-reduced-motion: no-preference)'
const PLACES = [['top', 'night'], ['looks', 'night'], ['packs', 'wood'], ['worlds', 'night'], ['skins', 'red'], ['friends', 'night'], ['servers', 'paper'], ['sync', 'dawn']] as const

/** Not on a slow or metered connection. */
const roomy = () => { const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection; return !net?.saveData && (!net?.effectiveType || net.effectiveType === '4g') }

export function Journey({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<Mode>(null)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = matchMedia(WALK)
    const set = () => setMode(mq.matches ? 'walk' : 'flow')
    set(); mq.addEventListener('change', set)
    return () => mq.removeEventListener('change', set)
  }, [])

  useEffect(() => {
    if (mode !== 'flow') return
    // Pictures start arriving two and a half screens ahead. Browsers left alone start much later, and a quick flick would outrun them.
    const io = new IntersectionObserver((seen) => seen.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); e.target.querySelectorAll('img').forEach((m) => { if (m.offsetParent) m.loading = 'eager' }) } }), { rootMargin: '0px 0px 250% 0px' })
    root.current!.querySelectorAll('.journey-view > *').forEach((x) => io.observe(x))
    return () => io.disconnect()
  }, [mode])

  useEffect(() => {
    if (mode !== 'walk') return
    gsap.registerPlugin(ScrollTrigger)
    const el = root.current!
    const clouds = (n: number) => { const v = PLACES[n] && el.querySelector(`[data-veil="${PLACES[n][0]}"]`); v?.querySelectorAll<HTMLImageElement>('img[data-src]').forEach((m) => { m.src = m.dataset.src!; m.removeAttribute('data-src') }) }
    // The big pictures of the scenes around you are held ready; the ones far away are let go.
    let here = -1
    const veilOf = (n: number) => PLACES[n] && el.querySelector(`[data-veil="${PLACES[n][0]}"]`)
    const around = (at: number) => {
      if (at === here) return; here = at
      PLACES.forEach(([id], n) => { const scene = document.getElementById(id), veil = veilOf(n); if (Math.abs(n - at) <= 2) { clouds(n); hold(scene); hold(veil) } else { release(scene); release(veil) } })
    }
    let grew = 0; const resized = () => { clearTimeout(grew); grew = window.setTimeout(sharpen, 400) }
    addEventListener('resize', resized)
    const ctx = gsap.context(() => {
      const scenes = PLACES.map(([id]) => document.getElementById(id))
      PLACES.forEach(([id], i) => {
        const slot = el.querySelector<HTMLElement>(`[data-slot="${id}"]`)!
        const scene = document.getElementById(id)!
        // A scene that comes near also fetches the pictures of the one after it.
        const set = (name: string, on: boolean) => { scene.toggleAttribute(name, on); if (on) [i, i + 1, i + 2].forEach((n) => { if (n < i + 2) scenes[n]?.querySelectorAll('img').forEach((m) => { m.loading = 'eager' }); clouds(n) }) }
        ScrollTrigger.create({ trigger: slot, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => { if (s.isActive) around(i) }, onRefresh: (s) => { if (s.isActive) around(i) } })
        const flag = (name: string, start: string, end: string) => ScrollTrigger.create({ trigger: slot, start, end, onToggle: (s) => set(name, s.isActive), onRefresh: (s) => set(name, s.isActive) })
        // Only the scenes on screen are painted, and only the one in front can be pressed.
        if (i) flag('data-near', 'top 90%', i === PLACES.length - 1 ? 'bottom -100%' : 'bottom 5%'); else flag('data-near', 'top bottom', 'bottom 5%')
        // Drawn a little before it is needed and kept a little after, so turning back never catches it half painted.
        flag('data-warm', i ? 'top 135%' : 'top bottom', i === PLACES.length - 1 ? 'bottom -100%' : 'bottom -45%')
        flag('data-front', i ? 'top 45%' : 'top bottom', i === PLACES.length - 1 ? 'bottom -100%' : 'bottom 45%')
        if (!i) return
        const before = document.getElementById(PLACES[i - 1][0])!
        const veil = el.querySelector(`[data-veil="${id}"]`)!
        const side = i % 2 ? 1 : -1
        const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: slot, start: 'top 88%', end: 'top 10%', scrub: true, onToggle: (s) => veil.toggleAttribute('data-near', s.isActive) } })
        const words = before.querySelector('.copy'), from = before.querySelector('.stage-box'), to = scene.querySelector('.stage-box')
        if (words) tl.to(words, { opacity: 0, y: -60, duration: 0.3 }, 0)
        if (from) tl.to(from, { scale: 1.16, duration: 1, ease: 'power1.in' }, 0)
        tl.fromTo(scene, { opacity: 0.004 }, { opacity: 1, duration: 0.26, ease: 'sine.inOut' }, 0.36)
        const late = scene.querySelector('.rope-line'); if (late) tl.fromTo(late, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.25 }, 0.66)
        if (to) tl.fromTo(to, { scale: 1.12 }, { scale: 1, duration: 0.72, ease: 'power1.out' }, 0.28)
        const h = () => innerHeight
        tl.fromTo(veil.querySelector('.v-thin'), { y: () => h() * 1.0, xPercent: 3 * side }, { y: () => -h() * 0.45, xPercent: -3 * side, duration: 1 }, 0)
          .fromTo(veil.querySelector('.v-mid'), { y: () => h() * 1.05, xPercent: -4 * side }, { y: () => -h() * 0.6, xPercent: 4 * side, duration: 0.96 }, 0.02)
          .fromTo(veil.querySelector('.v-big'), { y: () => h() * 1.1, xPercent: 5 * side }, { y: () => -h() * 0.95, xPercent: -5 * side, duration: 0.92 }, 0.06)
          .fromTo(veil.querySelector('.guide'), { x: () => -side * innerWidth * 0.34, y: () => h() * 0.5, rotate: -8 * side }, { x: () => side * innerWidth * 0.36, y: () => -h() * 0.85, rotate: 10 * side, duration: 0.95, ease: 'sine.inOut' }, 0.04)
      })
    }, el)
    // Coming to rest halfway through a change carries on to a whole scene, the way you were going. Everywhere else the scroll is left alone.
    // Only a wheel, a key or a finger counts: a page that measures itself again also moves the scroll, and must not set this off.
    let timer = 0, way = 0, touch = 0
    const settle = () => {
      const h = innerHeight, y = scrollY, lenis = scroller.lenis
      if (!lenis || !way) return
      for (const id of [...PLACES.slice(1).map((p) => p[0]), 'download']) {
        const at = placeOf(id); if (at === null) continue
        const from = at - h * 0.9, to = id === 'download' ? at : at - h * 0.08, p = (y - from) / (to - from)
        if (p <= 0 || p >= 1) continue
        const left = way > 0 ? 1 - p : p
        if (left < 0.02 || left > 0.9) return
        const goal = way > 0 ? to : from; way = 0
        lenis.scrollTo(goal, { duration: 0.55 + left * 0.75, easing: (t: number) => 1 - Math.pow(1 - t, 3) })
        return
      }
    }
    const moved = () => { clearTimeout(timer); if (way) timer = window.setTimeout(settle, 140) }
    const wheel = (e: WheelEvent) => { if (Math.abs(e.deltaY) > 1 && !e.ctrlKey) way = Math.sign(e.deltaY) }
    const key = (e: KeyboardEvent) => { way = ['ArrowDown', 'PageDown', ' '].includes(e.key) && !e.shiftKey ? 1 : ['ArrowUp', 'PageUp'].includes(e.key) ? -1 : 0 }
    const finger = (e: TouchEvent) => { const y = e.touches[0]?.clientY ?? 0; if (e.type === 'touchmove' && Math.abs(touch - y) > 2) way = Math.sign(touch - y); touch = y }
    const press = () => { way = 0 }
    const listen = (on: 'addEventListener' | 'removeEventListener') => {
      window[on]('scroll', moved, { passive: true } as AddEventListenerOptions); window[on]('wheel', wheel as EventListener, { passive: true } as AddEventListenerOptions); window[on]('keydown', key as EventListener)
      window[on]('touchstart', finger as EventListener, { passive: true } as AddEventListenerOptions); window[on]('touchmove', finger as EventListener, { passive: true } as AddEventListenerOptions); window[on]('pointerdown', press)
    }
    listen('addEventListener')
    // Links to a section, an address that names one, and the Tab key all land where that scene is in front.
    const go = (id: string, now = false) => { const y = placeOf(id); if (y !== null) goTo(y, now) }
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.pathname !== location.pathname) return
      const id = a.hash.slice(1); if (!PLACES.some((p) => p[0] === id)) return
      e.preventDefault(); e.stopPropagation(); history.replaceState(history.state, '', a.hash); go(id)
      if (a.closest('nav')) return
      const h = document.getElementById(id)?.querySelector<HTMLElement>('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) }
    }
    const focus = (e: FocusEvent) => { const t = e.target as HTMLElement, s = t.closest('section'); if (!t.matches(':focus-visible')) return
      // Past the walk, the browser has already brought it on screen. A glide still under way must not pull it back.
      if (!el.contains(t)) { if (!t.closest('header, .skip')) goTo(scrollY, true); return }
      if (s &&  !s.hasAttribute('data-front')) go(s.id) }
    document.addEventListener('click', click, true); document.addEventListener('focusin', focus)
    // Once the first screen has settled, fetch the rest of the walk, so a fast scroll never outruns the pictures.
    // Not on a slow or metered connection: there each scene fetches the next one as you go.
    const fetchAll = window.setTimeout(() => { if (!roomy()) return; el.querySelectorAll('img').forEach((m) => { m.loading = 'eager' }); PLACES.forEach((_, n) => clouds(n)) }, 2500)
    const first = location.hash.slice(1)
    ScrollTrigger.sort(); ScrollTrigger.refresh()
    const land = () => { ScrollTrigger.refresh(); go(first, true) }
    if (first) { requestAnimationFrame(land); setTimeout(land, 250) }
    return () => { clearTimeout(grew); removeEventListener('resize', resized); release(el); clearTimeout(timer); clearTimeout(fetchAll); listen('removeEventListener'); document.removeEventListener('click', click, true); document.removeEventListener('focusin', focus); ctx.revert(); document.querySelectorAll('[data-near],[data-front],[data-warm]').forEach((n) => { n.removeAttribute('data-near'); n.removeAttribute('data-front'); n.removeAttribute('data-warm') }) }
  }, [mode])

  return (
    <JourneyMode.Provider value={mode}>
      <div className="journey" data-mode={mode || undefined} ref={root}>
        <div className="journey-view">
          {children}
          <div className="veils" aria-hidden="true">
            {mode === 'walk' && PLACES.slice(1).map(([id, tone], i) => (
              <div key={id} className={`veil tone-${tone}`} data-veil={id}>
                <Strip wait tone={tone} src="clouds-thin" className="v-thin" /><Strip wait tone={tone} src="clouds-medium" className="v-mid" />
                <img className="guide" src={art(i % 2 ? 'ghost-look-left' : 'ghost-look-right')} alt="" />
                <Strip wait tone={tone} src="clouds-big" className="v-big" />
              </div>
            ))}
          </div>
          <Petals count={12} />
        </div>
        <div className="slots" aria-hidden="true">{PLACES.map(([id]) => <div key={id} data-slot={id} />)}</div>
      </div>
    </JourneyMode.Provider>
  )
}
