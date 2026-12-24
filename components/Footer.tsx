'use client'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { art, artSet } from '@/lib/art'
import { PLACES } from '@/lib/places'
import { Petals, Strip } from './Stage'

const LAMPS = [...PLACES.map((p) => [p.name, `/${p.id}/`] as const), ['Help', '/help/'] as const]
const PAPER = ['lantern-tall', 'lantern-round', 'lantern-squat', 'lantern-tall', 'lantern-round', 'lantern-squat', 'lantern-tall', 'lantern-round']
/** The road goes on: the gate from the first screen again, and the ghost walking off through it. */
export function Footer() {
  const root = useRef<HTMLElement>(null)
  const path = usePathname()
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(root.current!)
      const st = { trigger: root.current!, start: 'top bottom', end: 'bottom bottom', scrub: true }
      gsap.fromTo(q('.foot-road'), { scale: 1 }, { scale: 1.16, ease: 'none', scrollTrigger: st })
      gsap.fromTo(q('.foot-ghost'), { scale: 2.1, yPercent: 62 }, { scale: 1, yPercent: 0, ease: 'power1.out', scrollTrigger: st })
      gsap.from(q('.foot-lamps li'), { yPercent: -60, opacity: 0, stagger: 0.06, duration: 1, ease: 'back.out(1.4)', scrollTrigger: { trigger: q('.foot-lamps')[0], start: 'top 90%' } })
      gsap.fromTo(q('.foot-clouds'), { xPercent: -3 }, { xPercent: 3, ease: 'none', scrollTrigger: st })
    }, root.current!)
    return () => mm.revert()
  }, [path])
  return (
    <footer className="foot" ref={root}>
      <div className="foot-scene" aria-hidden="true"><div className="foot-road"><img data-plate="" data-solid="" src={art('tunnel')} srcSet={artSet('tunnel')} sizes="max(100vw, 178vh)" alt="" loading="lazy" /></div></div>
      <Strip src="clouds-big" tone="foot" className="foot-clouds" aria-hidden="true" />
      <div className="foot-gate">
        <div className="foot-beam" aria-hidden="true" style={{ backgroundImage: `url(${art('beam')})` }} />
        <nav aria-label="All pages"><ul className="foot-lamps">{LAMPS.map(([name, href], i) => <li key={href} style={{ '--drop': [3, 2, 1, 0, 0, 1, 2, 3][i], '--d': `${-i * 0.8}s` } as React.CSSProperties}><Link href={href} aria-current={path === href ? 'page' : undefined}><img src={art(PAPER[i])} alt="" loading="lazy" /><b>{name}</b></Link></li>)}</ul></nav>
      </div>
      <div className="foot-end">
        <img className="foot-ghost" src={art('ghost-from-behind')} alt="" aria-hidden="true" loading="lazy" />
        <p className="foot-bye">Safe travels</p>
        <div className="foot-row"><Link href="/download/" className="px-button">Get Wisp</Link><a className="px-button quiet" href="mailto:wisplaunchercontact@gmail.com">Write to us</a><Link className="px-button quiet" href="/versions/">All versions</Link></div>
        <nav className="foot-small" aria-label="Legal"><Link href="/privacy/">Privacy policy</Link><Link href="/terms/">Terms of service</Link></nav>
        <p className="legal">NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT</p>
      </div>
      <Petals count={8} />
    </footer>
  )
}
