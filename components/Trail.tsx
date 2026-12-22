'use client'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { art } from '@/lib/art'
import { useNext } from '@/lib/useReleases'
import { PLACES, place, type Id } from '@/lib/places'
import { Strip } from './Stage'

/** A path of lit stops down the page, with the ghost walking it as you scroll. */
export function Trail({ id }: { id: Id }) {
  const root = useRef<HTMLDivElement>(null)
  const p = place(id), next = PLACES[(PLACES.indexOf(p) + 1) % PLACES.length]
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const el = root.current!, q = gsap.utils.selector(el)
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const line = q('.trail-line')[0] as HTMLElement | undefined
      if (line) {
        const st = { trigger: line, start: 'top 60%', end: 'bottom 60%', scrub: true, invalidateOnRefresh: true }
        gsap.fromTo(q('.trail-lit'), { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: st })
        gsap.fromTo(q('.trail-ghost'), { y: 0 }, { y: () => line.offsetHeight, ease: 'none', scrollTrigger: st })
      }
      q('.stop').forEach((s, i) => {
        const side = i % 2 ? 1 : -1
        gsap.from(s.querySelector('.stop-art'), { x: 90 * side, rotate: 8 * side, opacity: 0, duration: 0.9, ease: 'back.out(1.5)', scrollTrigger: { trigger: s, start: 'top 72%' } })
        gsap.from(s.querySelector('.stop-words'), { x: -50 * side, opacity: 0, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 72%' } })
        ScrollTrigger.create({ trigger: s, start: 'center 60%', onToggle: () => {}, onEnter: () => s.setAttribute('data-lit', ''), onLeaveBack: () => s.removeAttribute('data-lit') })
      })
      gsap.fromTo(q('.trail-back img'), { scale: 1.02 }, { scale: 1.35, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom bottom', scrub: true } })
      gsap.fromTo(q('.onward-art'), { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: q('.onward')[0], start: 'top bottom', end: 'bottom bottom', scrub: true } })
    }, el)
    return () => mm.revert()
  }, [id])
  return (
    <div className={`trail-page trail-${id}`} ref={root}>
      {p.stops.length > 0 && <div className="trail-back" aria-hidden="true"><div><img src={art(p.bg)} alt="" loading="lazy" /></div></div>}
      {p.stops.length > 0 && <div className="trail">
        <Strip src="clouds-big" tone="trail" className="trail-clouds" aria-hidden="true" />
        <div className="trail-line" aria-hidden="true"><i className="trail-lit" /><img className="trail-ghost" src={art('ghost-from-behind')} alt="" /></div>
        <ol className="stops">
          {p.stops.map((s) => <li key={s.h} className="stop"><div className="stop-art" aria-hidden="true"><img src={art(s.art)} alt="" loading="lazy" />{s.label && <b>{s.label}</b>}</div><i className="stop-lamp" aria-hidden="true"><img src={art('lantern-round')} alt="" loading="lazy" /></i><div className="stop-words"><h2>{s.h}</h2><p>{s.p}</p>{s.next && <Soon />}</div></li>)}
        </ol>
      </div>}
      <section className="know" aria-labelledby="know"><div className="know-paper"><h2 id="know">Good to know</h2><ul>{p.know.map((k) => <li key={k}>{k}</li>)}</ul><Link href="/download/" className="px-button red">Get Wisp</Link></div></section>
      <Link href={`/${next.id}/`} className={`onward onward-${next.id}`}>
        <span className="onward-art" aria-hidden="true"><img src={art(next.bg)} alt="" loading="lazy" /></span>
        <img className="onward-who" src={art(next.who)} alt="" aria-hidden="true" loading="lazy" />
        <span className="onward-words"><span>Keep walking</span><strong>{next.name}</strong></span>
      </Link>
    </div>
  )
}
/** Goes away by itself once a public version has these parts. */
export const Soon = () => useNext() ? <p className="soon-line"><span className="soon">Coming in the next version</span></p> : null
