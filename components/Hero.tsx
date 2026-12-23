'use client'
import { useContext, useEffect, useRef } from 'react'
import Link from 'next/link'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { art, artSet } from '@/lib/art'
import { JourneyMode } from './Journey'
import { Strip } from './Stage'

/** Scrolling walks through the gate. The window that rises from the clouds is the same one the next words talk about. */
export function Hero() {
  const root = useRef<HTMLElement>(null)
  const mode = useContext(JourneyMode)
  useEffect(() => {
    if (!mode) return
    gsap.registerPlugin(ScrollTrigger)
    const el = root.current!
    const slot = (mode === 'walk' && document.querySelector('[data-slot="top"]')) || el
    const q = gsap.utils.selector(el)
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const phone = window.innerWidth < 760
      // The ghost sweeps past the letters once, then hovers. The lit letters are masked to its lantern.
      const word = q('.word')[0] as HTMLElement
      const ghost = q('.hero-ghost')[0] as HTMLElement
      const lantern = { x: -0.1, y: 0.4 }
      const paint = () => { word.style.setProperty('--lx', `${lantern.x * 100}%`); word.style.setProperty('--ly', `${lantern.y * 100}%`) }
      const place = () => {
        const r = word.getBoundingClientRect(), p = (word.offsetParent as HTMLElement).getBoundingClientRect(), k = p.width / ((word.offsetParent as HTMLElement).offsetWidth || 1)
        gsap.set(ghost, { x: (r.left - p.left + r.width * lantern.x) / k, y: (r.top - p.top + r.height * lantern.y) / k }); paint()
      }
      const intro = gsap.timeline({ onUpdate: place })
        .to(lantern, { x: 0.45, y: 1.12, duration: 1.5, ease: 'sine.inOut' })
        .to(lantern, { x: phone ? 0.86 : 1.04, y: phone ? 1.2 : 0.78, duration: 1.4, ease: 'sine.inOut' })
        .fromTo(word, { '--reach': phone ? '60vw' : '34vw' }, { '--reach': phone ? '230vw' : '150vw', duration: 1.6, ease: 'sine.inOut' }, 1.9)
      // The sweep waits for the opening to clear.
      const begin = () => { intro.play() }
      if (document.querySelector('.loader') && !('seen' in document.documentElement.dataset)) { intro.pause(); addEventListener('wisp-open', begin, { once: true }) }
      place()
      const move = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return
        const r = word.getBoundingClientRect()
        word.style.setProperty('--px', `${((e.clientX - r.left) / r.width) * 100}%`); word.style.setProperty('--py', `${((e.clientY - r.top) / r.height) * 100}%`)
        gsap.to(q('.hero-tunnel'), { xPercent: (0.5 - e.clientX / innerWidth) * 1.2, duration: 1, overwrite: 'auto' })
        gsap.to(q('.branches'), { xPercent: (0.5 - e.clientX / innerWidth) * 3, duration: 1, overwrite: 'auto' })
      }
      el.addEventListener('pointermove', move)

      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: slot, start: 'top top', end: 'bottom bottom', scrub: true } })
      tl.to(q('.hero-tunnel'), { scale: 1.75, duration: 1 }, 0)
        .to(q('.front-gate'), { scale: 3.6, duration: 0.6, ease: 'power1.in' }, 0).to(q('.front-gate'), { autoAlpha: 0, duration: 0.18 }, 0.4)
        .to(q('.branch-a'), { x: '-60vw', scale: 1.8, duration: 0.55, ease: 'power1.in' }, 0).to(q('.branch-b'), { x: '55vw', scale: 1.8, duration: 0.55, ease: 'power1.in' }, 0)
        .to(q('.hero-copy'), { autoAlpha: 0, y: -40, duration: 0.18 }, 0.02)
        .to(q('.word'), { scale: 1.5, yPercent: -40, duration: 0.45, ease: 'power1.in' }, 0).to(q('.word'), { autoAlpha: 0, duration: 0.15 }, 0.3)
        .to(ghost, { autoAlpha: 0, scale: 0.7, duration: 0.14 }, 0.12)
        .fromTo(q('.window'), { y: () => innerHeight * (phone ? 0.5 : 0.4), scale: 0.66 }, { y: 0, scale: 1, duration: 0.62, ease: 'power2.out' }, 0.12)
        .to(q('.hc-big'), { yPercent: 34, duration: 0.7 }, 0).to(q('.hc-mid'), { yPercent: 60, duration: 0.7 }, 0.05)
        .fromTo(q('.app-copy'), { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.2 }, 0.56)
        .fromTo(q('.app-ghost'), { autoAlpha: 0, x: -80, rotate: -14 }, { autoAlpha: 1, x: 0, rotate: 0, duration: 0.2 }, 0.66)
        .to({}, { duration: 0.12 })
      return () => { removeEventListener('wisp-open', begin); intro.kill(); el.removeEventListener('pointermove', move) }
    }, el)
    return () => mm.revert()
  }, [mode])
  return (
    <section className="hero" id="top" ref={root} aria-label="Welcome">
      <div className="hero-view">
        <div className="hero-art" aria-hidden="true">
          <picture className="hero-tunnel">
            <source media="(max-aspect-ratio: 4/5)" srcSet={art('phone-hero')} />
            <img data-plate="" data-solid="" src={art('tunnel')} srcSet={artSet('tunnel')} sizes="max(100vw, 178vh)" alt="" fetchPriority="high" />
          </picture>
          <div className="front-gate"><img data-plate="" src={art('front-gate')} alt="" /></div>
          <div className="branches"><div className="branch-a"><img data-plate="" src={art('branch-left')} alt="" fetchPriority="low" /></div><div className="branch-b"><img data-plate="" src={art('branch-right')} alt="" fetchPriority="low" /></div></div>
        </div>
        <h1 className="word"><span className="sr">Follow the lantern</span><img data-plate="" className="word-dim" src={art('letters-dim')} alt="" /><img data-plate="" className="word-lit" src={art('letters-lit')} alt="" /></h1>
        <div className="hero-copy">
          <p>Wisp is a free launcher for Minecraft: Java Edition. Packs, worlds, friends and servers, in one place.</p>
          <div className="row"><Link href="/download/" className="px-button">Get Wisp</Link><a href="#looks" className="px-button quiet">See inside</a></div>
        </div>
        <img className="hero-ghost" src={art('ghost-look-right')} alt="" aria-hidden="true" />
        <div className="app-part">
          <div className="app-copy"><h2>One gate. Every world.</h2><p>Open Wisp and carry on where you stopped. Your last world is one press away.</p></div>
          <div className="window"><img data-plate="" data-solid="" src={art('app-home')} alt="Wisp's Home screen: the world you played last, a Play button, and more worlds underneath." width={1280} height={800} fetchPriority="low" /></div>
          <img className="app-ghost" src={art('ghost-lean')} alt="" fetchPriority="low" aria-hidden="true" />
        </div>
        <div className="hero-clouds" aria-hidden="true"><Strip first src="clouds-medium" tone="hero" className="hc-mid" /><Strip first src="clouds-big" className="hc-big" /></div>
      </div>
    </section>
  )
}
