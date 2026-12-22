'use client'
import { useContext, useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { JourneyMode } from './Journey'

type Build = (q: (s: string) => Element[], el: HTMLElement, place: HTMLElement) => void | (() => void)
/** `place` is what to watch the scroll against: the section itself, or its slot when the sections share one view.
    Runs a section's movement, and nothing at all when the visitor asked for less of it. */
export function useScene(build: Build) {
  const ref = useRef<HTMLElement>(null)
  const mode = useContext(JourneyMode)
  useEffect(() => {
    if (!mode) return
    gsap.registerPlugin(ScrollTrigger)
    const el = ref.current!
    const walk = mode === 'walk'
    const place = (walk && document.querySelector<HTMLElement>(`[data-slot="${el.id}"]`)) || el
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const copy = el.querySelector('.copy')
      if (copy) gsap.from(copy.children, { y: 44, opacity: 0, duration: 0.8, stagger: 0.09, ease: 'power3.out', scrollTrigger: walk ? { trigger: place, start: 'top 40%', toggleActions: 'play none none reverse' } : { trigger: copy, start: 'top 82%' } })
      const bg = el.querySelector('.stage-bg')
      if (bg) gsap.fromTo(bg, { scale: 1.09, yPercent: -3 }, { yPercent: 3, ease: 'none', scrollTrigger: { trigger: place, start: 'top bottom', end: 'bottom top', scrub: true } })
      const seam = el.nextElementSibling
      if (seam?.classList.contains('seam')) seam.querySelectorAll<HTMLElement>('[data-drift]').forEach((c) => {
        const d = Number(c.dataset.drift)
        gsap.fromTo(c, { xPercent: 4 * d, yPercent: d > 0 ? 26 : 8 }, { xPercent: -4 * d, yPercent: d > 0 ? -16 : -6, ease: 'none', scrollTrigger: { trigger: seam, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
      return build(gsap.utils.selector(el), el, place)
    }, el)
    return () => mm.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode])
  return ref
}
