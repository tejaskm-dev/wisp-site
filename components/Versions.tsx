'use client'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { art } from '@/lib/art'
import { useReleases } from '@/lib/useReleases'
import { Fold } from './Fold'
import { Files } from './Files'
import { Petals, Stage, Strip } from './Stage'

const LAMP = ['lantern-round', 'lantern-tall', 'lantern-squat']
const day = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
/** Every public version on one long cord. The newest lantern burns brightest; the light runs down as you scroll. */
export function Versions() {
  const { all, latest } = useReleases()
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(root.current!)
      gsap.fromTo(q('.v-cord i'), { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: q('.v-list')[0], start: 'top 60%', end: 'bottom 60%', scrub: true } })
      q('.v-row').forEach((row) => {
        ScrollTrigger.create({ trigger: row, start: 'top 62%', onToggle: (s) => row.toggleAttribute('data-lit', s.isActive || s.progress === 1), onRefresh: (s) => row.toggleAttribute('data-lit', s.progress > 0) })
        gsap.from(row.querySelector('.v-card'), { x: 60, opacity: 0, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: row, start: 'top 86%' } })
      })
    }, root.current!)
    return () => mm.revert()
  }, [all])
  return (
    <div className="versions" ref={root}>
      <section className="v-top" aria-labelledby="versions-h">
        <Stage bg="storehouse" focus={50} />
        <div className="v-head"><h1 id="versions-h">Every Wisp so far</h1><p>The newest is the one you want. Older versions stay here in case you need one.</p></div>
        <img className="v-who" src={art('ghost-leaning')} alt="" aria-hidden="true" />
        <Strip src="clouds-big" className="v-clouds" aria-hidden="true" />
      </section>
      <div className="v-list">
        <div className="v-cord" aria-hidden="true"><i /></div>
        <ol>{all.map((r, i) => {
          const newest = r.version === latest.version
          return (
            <li key={r.version} className="v-row" data-newest={newest || undefined}>
              <div className="v-lamp" aria-hidden="true"><img src={art(LAMP[i % 3])} alt="" /></div>
              <article className="v-card" aria-labelledby={`v-${r.version}`}>
                <header><h2 id={`v-${r.version}`}>{r.version}</h2>{newest && <span className="soon">Newest</span>}<time dateTime={r.date}>{day(r.date)}</time></header>
                {r.news.length > 0 && <ul className="v-news">{r.news.map((n) => <li key={n}>{n}</li>)}</ul>}
                {newest && <Link className="px-button red" href="/download/">Get Wisp</Link>}
                <Fold open={newest || undefined} title={newest ? 'All its files' : 'Download this version'}><Files release={r} /></Fold>
                <a className="v-notes" href={r.page}>Read the full notes for {r.version}</a>
              </article>
            </li>
          )
        })}</ol>
      </div>
      <Petals count={10} />
    </div>
  )
}
