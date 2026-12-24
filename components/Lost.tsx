'use client'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { gsap } from 'gsap'
import { art, artSet } from '@/lib/art'
import { Petals } from './Stage'

/** Every gate in the painting is this much bigger than the next one, around the same point. So the
 *  painting laid over itself, grown by one gate, matches, and the walk never has to end. */
const STEP = 1.49
const GATES = 6
const SAYS = ['Page not found', 'Still not found', 'Not here either', 'We passed this one', 'Same gate again', 'The map is wrong', 'Definitely lost', 'Nice evening, though', 'Is it this way?', 'It was not']
const SPIRITS = ['wave-mask', 'wave-blanket', 'wave-headband']
const POSES = ['ghost-from-behind', 'ghost-look-left', 'ghost-look-right', 'note-map', 'ghost-look-front'] as const
const START = 0.42

const ramp = (from: number, to: number, x: number) => Math.min(1, Math.max(0, (x - from) / (to - from)))
/** Which gate a set of pieces is right now: it goes back to the far end once it's behind you. */
const gateOf = (slot: number, walked: number) => slot + GATES * Math.ceil((walked - 2.9 - slot) / GATES)
/** Every second gate has a sign, so each one can be read past the one before it. */
const words = (gate: number) => (gate % 2 ? null : SAYS[(((gate / 2) % SAYS.length) + SAYS.length) % SAYS.length])
const spirit = (gate: number) => (((gate % 3) + 3) % 3 === 1 ? SPIRITS[((Math.floor(gate / 3) % 3) + 3) % 3] : null)

/** Where one gate's pieces are, `walked` gates down the path. Signs go before they're wider than the screen (`most`). */
function look(gate: number, walked: number, most: number) {
  const near = walked - gate, size = STEP ** near
  return { size, z: Math.round((near + 4) * 10), legs: ramp(1.7, 2.1, size), sign: gate % 2 ? 0 : ramp(-3, -2, near) * (1 - ramp(most * 0.77, most, size)), spirit: ramp(-2.6, -1.8, near) }
}

/** Page not found: a walk through gates that never end, each with a sign that says so. */
export function Lost() {
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = root.current!
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = <T extends Element = HTMLElement>(s: string) => [...el.querySelectorAll<T & HTMLElement>(s)]
      const roads = q('.lost-road'), sets = q('.lost-gate'), ghost = q('.lost-ghost')[0], hop = q('.lost-hop')[0], shade = q('.lost-shade')[0], count = q('.lost-count b')[0]
      const parts = sets.map((g) => ({ g, legs: g.querySelector<HTMLElement>('.lost-legs')!, sign: g.querySelector<HTMLElement>('.lost-sign')!, says: g.querySelector<HTMLElement>('small')!, wave: g.querySelector<HTMLImageElement>('.lost-spirit')!, gate: NaN }))
      const go = { walked: START, pace: 0, run: 1, x: 0, y: 0 }
      const steer = { x: gsap.quickTo(go, 'x', { duration: 0.9, ease: 'power3' }), y: gsap.quickTo(go, 'y', { duration: 0.9, ease: 'power3' }) }
      let most = 1.75, passed = 0
      const measure = () => { most = Math.min(1.75, Math.max(1.2, (innerWidth * 1.12) / (parts[0].sign.offsetWidth / 2))) }
      measure()

      const draw = (_: number, ms: number) => {
        if ('off' in el.dataset) return
        go.walked += (Math.min(ms, 50) / 1000) * 0.46 * go.pace * go.run
        const whole = Math.floor(go.walked), part = go.walked - whole
        // The nearer painting lets go as its gate reaches you, and the one behind it takes its place.
        const shift = (size: number) => `translate3d(${go.x * (34 - 26 * size)}px, ${go.y * (12 - 9 * size)}px, 0)`
        const far = STEP ** part, close = far * STEP
        roads[0].style.transform = `${shift(far)} scale(${far})`
        roads[1].style.transform = `${shift(close)} scale(${close})`
        roads[1].style.opacity = String(1 - ramp(0.3, 1, part))
        parts.forEach((p, slot) => {
          const gate = gateOf(slot, go.walked)
          if (gate !== p.gate) {
            p.gate = gate
            p.says.textContent = words(gate)
            const who = spirit(gate)
            p.wave.hidden = !who
            if (who) { p.wave.src = art(who); p.wave.dataset.side = gate % 2 ? 'left' : 'right' }
          }
          const at = look(gate, go.walked, most)
          p.g.style.transform = `${shift(at.size)} scale(${at.size / 2})`
          p.g.style.zIndex = String(at.z)
          p.legs.style.opacity = String(at.legs); p.sign.style.opacity = String(at.sign); p.wave.style.opacity = String(at.spirit)
        })
        const foot = Math.abs(Math.sin(go.walked * Math.PI * 2.5)), walking = Math.min(1, go.pace)
        hop.style.transform = `translateY(${-foot * walking * 11}%) rotate(${Math.sin(go.walked * Math.PI * 2.5) * walking * 2.6 + go.x * 3}deg)`
        shade.style.transform = `scale(${1 - foot * walking * 0.28})`
        // Under the beam of the nearest gate, it counts.
        const now = Math.max(0, Math.floor(go.walked - 0.9))
        if (now !== passed) { passed = now; count.textContent = String(now) }
      }
      gsap.ticker.add(draw)

      // The ghost walks a while, stops, looks around, asks the map, and carries on regardless.
      const pose = (name: (typeof POSES)[number]) => () => { ghost.dataset.pose = name }
      const turn = { scaleX: 0.72, duration: 0.09, ease: 'power1.in', yoyo: true, repeat: 1 }
      const story = gsap.timeline({ repeat: -1, delay: 0.2 })
        .to(go, { pace: 1, duration: 1.4, ease: 'power2.inOut' }, 0)
        .to(go, { pace: 0, duration: 1.1, ease: 'power2.out' }, 8)
      ;([['ghost-look-left', 9.3], ['ghost-look-right', 10.3], ['note-map', 11.4], ['ghost-look-front', 13.2], ['ghost-from-behind', 14.1]] as const).forEach(([name, at]) => {
        story.to('.lost-turn', turn, at).add(pose(name), at + 0.09)
      })
      story.to('.lost-turn', { y: -16, duration: 0.16, ease: 'power2.out', yoyo: true, repeat: 1 }, 13.5).to({}, { duration: 0.3 }, 14.3)

      // The pointer looks around; holding it runs.
      const run = (on: boolean) => {
        el.toggleAttribute('data-run', on)
        gsap.to(go, { run: on ? 3.4 : 1, duration: on ? 0.5 : 0.9, ease: 'power2.out', overwrite: 'auto' })
        if (on && go.pace < 0.9) { story.pause(0); ghost.dataset.pose = 'ghost-from-behind'; story.play(0.6) }
      }
      const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { steer.x((e.clientX / innerWidth) * 2 - 1); steer.y((e.clientY / innerHeight) * 2 - 1) } }
      const down = (e: PointerEvent) => { if (e.button === 0 && !(e.target as Element).closest('a, button')) run(true) }
      const up = () => { if (el.hasAttribute('data-run')) run(false) }
      const key = (e: KeyboardEvent) => { if (e.key === 'ArrowUp' && !e.repeat) run(true) }
      addEventListener('resize', measure); addEventListener('pointermove', move, { passive: true }); el.addEventListener('pointerdown', down)
      for (const end of ['pointerup', 'pointercancel', 'blur', 'keyup'] as const) addEventListener(end, up)
      el.addEventListener('keydown', key)
      return () => {
        gsap.ticker.remove(draw); removeEventListener('resize', measure); removeEventListener('pointermove', move); el.removeEventListener('pointerdown', down); el.removeEventListener('keydown', key)
        for (const end of ['pointerup', 'pointercancel', 'blur', 'keyup'] as const) removeEventListener(end, up)
      }
    }, el)
    return () => mm.revert()
  }, [])

  return (
    <section className="lost" ref={root} aria-labelledby="lost-h">
      <div className="lost-scene" aria-hidden="true">
        <div className="lost-stage">
          {[STEP ** START, STEP ** (START + 1)].map((size, i) => <img key={i} className="lost-road" src={art('tunnel')} srcSet={artSet('tunnel')} sizes="max(112vw, 238vh)" alt="" style={{ transform: `scale(${size})`, opacity: i ? 1 - ramp(0.3, 1, START) : 1 }} />)}
          {Array.from({ length: GATES }, (_, slot) => {
            const gate = gateOf(slot, START), at = look(gate, START, 1.75), who = spirit(gate)
            return (
              <div key={slot} className="lost-gate" style={{ transform: `scale(${at.size / 2})`, zIndex: at.z }}>
                <img className="lost-legs" src={art('front-gate')} srcSet={artSet('front-gate')} sizes="max(112vw, 238vh)" alt="" style={{ opacity: at.legs }} />
                <img className="lost-spirit" src={art(who ?? SPIRITS[0])} alt="" hidden={!who} data-side={gate % 2 ? 'left' : 'right'} style={{ opacity: at.spirit }} />
                <div className="lost-sign" style={{ opacity: at.sign, backgroundImage: `url(${art('plate-paper')})` }}><b>404</b><small>{words(gate)}</small></div>
              </div>
            )
          })}
        </div>
        <div className="lost-dark" />
        <Petals count={9} />
      </div>
      <div className="lost-front">
        <div className="lost-ghost" data-pose="ghost-from-behind" aria-hidden="true">
          <i className="lost-glow" /><i className="lost-shade" />
          <div className="lost-hop"><div className="lost-turn">{POSES.map((p) => <img key={p} src={art(p)} alt="" data-is={p} />)}</div></div>
        </div>
        <div className="lost-paper">
          <div><h1 id="lost-h">This path goes nowhere</h1><p>That page isn’t here. It may have moved, or part of the link is missing.</p></div>
          <div className="lost-ways"><Link className="px-button red" href="/">Back to the start</Link><Link className="px-button quiet" href="/help/">Ask for help</Link></div>
          <p className="lost-count" aria-hidden="true">Gates so far: <b>0</b>. Hold anywhere to run.</p>
        </div>
      </div>
    </section>
  )
}
