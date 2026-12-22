'use client'
import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { art } from '@/lib/art'
import { scroller } from '@/lib/scroll'

const LAMPS = ['lantern-tall', 'lantern-round', 'lantern-squat', 'lantern-round', 'lantern-squat', 'lantern-round', 'lantern-tall']
/** Runs before anything is drawn: no opening for people who saw it this visit, who prefer no movement, or who came to download. */
export const SKIP_LOADER = `try{if(sessionStorage.wispOpened||/\\/download/.test(location.pathname)||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.dataset.seen=''}catch(e){}`

/** One lantern lights for every seventh of the first screen that has really arrived. */
export function Loader() {
  const root = useRef<HTMLDivElement>(null)
  const [gone, setGone] = useState(false)
  useEffect(() => {
    const el = root.current
    const open = () => { try { sessionStorage.wispOpened = '1' } catch {} ; document.documentElement.dataset.seen = ''; dispatchEvent(new Event('wisp-open')); setGone(true) }
    if (!el || 'seen' in document.documentElement.dataset) { open(); return }
    const lamps = [...el.querySelectorAll('.loader-lamps i')], ghost = el.querySelector<HTMLElement>('.loader-ghost')!
    const waits = [...document.querySelectorAll<HTMLImageElement>('#main section:first-of-type img')].filter((m) => m.loading !== 'lazy')
    const start = performance.now()
    let lit = 0, tl: gsap.core.Timeline | undefined
    const hold = requestAnimationFrame(() => scroller.lenis?.stop())
    const timer = window.setInterval(() => {
      const late = performance.now() - start > 4500
      const share = late || !waits.length ? 1 : waits.filter((m) => m.complete).length / waits.length
      if (lit < Math.floor(share * lamps.length)) { lamps[lit].classList.add('lit'); lit++; ghost.style.transform = `translateX(${4 + (lit / lamps.length) * 90}%)` }
      if (lit < lamps.length) return
      clearInterval(timer)
      const q = gsap.utils.selector(el)
      tl = gsap.timeline({ delay: 0.3 })
        .to(q('.loader-row'), { y: '-70svh', duration: 0.9, ease: 'power2.in' }, 0)
        .to(q('.bank.r'), { xPercent: 125, duration: 1.3, ease: 'power2.inOut', stagger: 0.08 }, 0.2)
        .to(q('.bank.l'), { xPercent: -125, duration: 1.3, ease: 'power2.inOut', stagger: 0.08 }, 0.2)
        .to(el, { backgroundColor: 'rgba(18, 11, 8, 0)', duration: 0.7, ease: 'power1.inOut' }, 0.45)
        .call(() => { scroller.lenis?.start(); dispatchEvent(new Event('wisp-open')); el.style.pointerEvents = 'none' }, [], 0.6)
        .call(open, [], 1.65)
    }, 120)
    return () => { cancelAnimationFrame(hold); clearInterval(timer); tl?.kill(); scroller.lenis?.start() }
  }, [])
  if (gone) return null
  return (
    <div className="loader" ref={root} aria-hidden="true">
      <div className="loader-row">
        <div className="loader-beam" style={{ backgroundImage: `url(${art('beam')})` }} />
        <div className="loader-lamps">{LAMPS.map((l, i) => <i key={i} style={{ '--drop': [3, 1, 2, 0, 2, 1, 3][i], '--d': `${-i * 0.6}s` } as React.CSSProperties}><img src={art(l)} alt="" /></i>)}</div>
        <div className="loader-ghost"><img src={art('ghost-look-right')} alt="" /></div>
      </div>
      {['c1', 'c2'].flatMap((c) => ['l', 'r'].map((s) => <div key={c + s} className={`bank ${c} ${s}`}><img src={art('cloud-bank')} alt="" /></div>))}
    </div>
  )
}
