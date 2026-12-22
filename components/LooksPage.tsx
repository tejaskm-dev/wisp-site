'use client'
import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { art } from '@/lib/art'
import { place } from '@/lib/places'
import { Soon } from './Trail'

const BANDS = [['wisp', 'Wisp', 'Red gates and warm lanterns. Carved wood, paper signs, petals in the wind.'], ['azure', 'Azure', 'The same shrine once the moon is up. Everything warm turns cold and quiet.'], ['native', 'Native', 'Chunky blocks from edge to edge, under a long sunset.'], ['classic', 'Classic', 'Plain and calm. The one to pick if you want the pictures to stay out of the way.']] as const
/** Each look fills the screen, and the next one fades in over it. */
export function LooksPage() {
  const root = useRef<HTMLElement>(null)
  const p = place('looks')
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('.band').forEach((b, i) => {
        const pic = b.querySelector('.band-art')!, words = b.querySelector('.band-words')!
        gsap.fromTo(pic, { scale: 1.16 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: b, start: 'top bottom', end: 'bottom bottom', scrub: true } })
        gsap.from(words, i ? { y: 60, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: b, start: 'top 45%' } } : { y: 60, opacity: 0, duration: 0.8, ease: 'power3.out' })
      })
    }, root.current!)
    return () => mm.revert()
  }, [])
  return (
    <section className="bands" ref={root} aria-labelledby="looks-h">
      {BANDS.map(([id, name, line], i) => (
        <div className="band" key={id}>
          <div className="band-art"><img src={art('look-' + id)} alt="" loading={i ? 'lazy' : 'eager'} /></div>
          <div className="band-words">{!i && <><h1 id="looks-h">{p.title}</h1><p className="band-lead">{p.text}</p><Soon /></>}<h2>{name}</h2><p>{line}</p></div>
        </div>
      ))}
    </section>
  )
}
