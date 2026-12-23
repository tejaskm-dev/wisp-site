'use client'
import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { watchPlates } from '@/lib/plates'
import { scroller } from '@/lib/scroll'
import { Scrollbar } from './Scrollbar'
import { Footer } from './Footer'
import { Nav } from './Nav'

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  const light = useRef<HTMLDivElement>(null)

  // Smooth scrolling, only for people who are fine with movement.
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, anchors: { offset: -56 } })
      scroller.lenis = lenis
      // The lantern on the rail swings with the speed of the scroll.
      const lamp = document.querySelector('.rail-lamp img'), swing = lamp && gsap.quickTo(lamp, 'rotation', { duration: 0.5, ease: 'power2' })
      lenis.on('scroll', ({ velocity }: Lenis) => swing?.(gsap.utils.clamp(-28, 28, velocity * -0.9)))
      const tick = (t: number) => lenis.raf(t * 1000)
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      return () => { gsap.ticker.remove(tick); lenis.destroy(); scroller.lenis = null }
    })
    return () => mm.revert()
  }, [path])

  // Pause whatever is well off the screen.
  useEffect(() => {
    const io = new IntersectionObserver((all) => all.forEach((e) => e.target.toggleAttribute('data-off', !e.isIntersecting)), { rootMargin: '25% 0px' })
    document.querySelectorAll('#main section, #main > div > *, .stop, .v-row, .foot').forEach((el) => { if (!el.classList.contains('journey-view') && !el.classList.contains('slots')) io.observe(el) })
    return () => { io.disconnect(); document.querySelectorAll('[data-off]').forEach((el) => el.removeAttribute('data-off')) }
  }, [path])

  useEffect(() => watchPlates(), [path])

  // You carry the light: it follows the pointer, or whatever the keyboard has reached.
  useEffect(() => {
    const el = light.current!
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' })
      const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' })
      const go = (px: number, py: number) => { el.dataset.on = ''; x(px); y(py) }
      const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') go(e.clientX, e.clientY) }
      const focus = (e: FocusEvent) => {
        const t = e.target as HTMLElement
        if (!t.matches(':focus-visible')) return
        const r = t.getBoundingClientRect(); go(r.left + r.width / 2, r.top + r.height / 2)
      }
      window.addEventListener('pointermove', move, { passive: true })
      document.addEventListener('focusin', focus)
      return () => { window.removeEventListener('pointermove', move); document.removeEventListener('focusin', focus); delete el.dataset.on }
    })
    return () => mm.revert()
  }, [])

  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
      <Scrollbar />
      <div ref={light} className="carried-light" aria-hidden="true" />
    </>
  )
}
