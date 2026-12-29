'use client'
import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { art } from '@/lib/art'
import { Piece, Stage, Strip } from './Stage'
import { place as placeInfo, type Id } from '@/lib/places'
import Link from 'next/link'
import { Soon } from './Trail'
import { useScene } from './useScene'

type Lead = { lead?: boolean }
/** A scene's words. `lead` is the scene at the top of its own page, which says more than the walk does. */
function Words({ id, title, text, lead, soon, className = '', children }: { id: Id; title: string; text: string; soon?: boolean; className?: string; children?: React.ReactNode } & Lead) {
  const p = placeInfo(id), H = lead ? 'h1' : 'h2'
  return <div className={`copy ${className}`}><H id={`${id}-h`}>{lead ? p.title : title}</H><p>{lead ? p.text : text}</p>{soon && <Soon />}{children}{!lead && <p><Link className="more" href={`/${id}/`}>More about {p.name.toLowerCase()}</Link></p>}</div>
}

const LOOKS = [
  ['classic', 'Classic', 'A quiet road under a big moon.'],
  ['wisp', 'Wisp', 'Red gates, warm lanterns, late evening.'],
  ['azure', 'Azure', 'The same shrine in blue moonlight.'],
  ['native', 'Native', 'Blocks all the way, at sunset.'],
] as const

export function Looks() {
  const [on, setOn] = useState(1)
  const ref = useScene((q, _el, place) => { gsap.from(q('.fold'), { rotateY: -68, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: place.dataset.slot ? place : q('.screen')[0], start: place.dataset.slot ? 'top 45%' : 'top 78%' } }) })
  return (
    <section className="looks" id="looks" ref={ref} aria-labelledby="looks-h">
      <img className="looks-back" key={LOOKS[on][0]} src={art('look-' + LOOKS[on][0])} alt="" aria-hidden="true" />
      <Words id="looks" className="center" soon title="One road, four nights" text="Wisp comes in four looks. Pick a panel to unfold it." />
      <div className="screen" role="radiogroup" aria-label="Looks">
        {LOOKS.map(([id, name, line], i) => (
          <label key={id} className="fold" data-on={on === i || undefined}>
            <input type="radio" name="look" value={id} checked={on === i} onChange={() => setOn(i)} />
            <span className="fold-art"><img src={art('look-' + id)} alt="" loading="lazy" /></span>
            <span className="fold-line">{line}</span>
            <span className="fold-plate"><img src={art(on === i ? 'plate-paper' : 'plate-dark')} alt="" /><b>{name}</b></span>
          </label>
        ))}
      </div>
    </section>
  )
}

const TREASURE: [string, number, number, number, number][] = [
  ['lighthouse', 960, 335, 105, -6], ['boat', 1060, 215, 118, 8], ['compass', 800, 440, 92, -12], ['gears', 830, 285, 92, 10], ['book', 690, 520, 88, 15],
  ['kite-cloud', 720, 190, 122, 0], ['coral', 640, 360, 88, -8], ['map', 1190, 240, 88, 10], ['mushrooms', 915, 190, 88, 5], ['tree', 560, 235, 78, -6],
]
export function Packs({ lead }: Lead) {
  const ref = useScene((q, _el, place) => {
    const stage = q('.stage')[0] as HTMLElement
    const tl = gsap.timeline({ scrollTrigger: { trigger: place, start: 'top 45%', end: 'bottom 95%', scrub: true } })
    q('.treasure').forEach((t, i) => {
      const [, x, y] = TREASURE[i]; const k = () => stage.offsetWidth / 1600
      tl.from(t, { x: () => (960 - x) * k(), y: () => (640 - y) * k(), scale: 0.2, autoAlpha: 0, rotate: 60 * (i % 2 ? 1 : -1), ease: 'back.out(1.3)', duration: 0.5 }, i * 0.05)
    })
    gsap.from(q('.leaning'), { xPercent: 60, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: place, start: 'top 40%' } })
  })
  return (
    <section className="scene packs" id="packs" ref={ref} aria-labelledby="packs-h">
      <Stage bg="storehouse" focus={58}>
        <Piece src="crate-bench" x={960} y={890} w={560} className="shadowed" />
        {TREASURE.map(([n, x, y, w, r], i) => <Piece key={n} x={x} y={y} w={w} className="treasure"><img className="bob" style={{ '--r': `${r}deg`, '--d': `${-i * 0.7}s` } as React.CSSProperties} src={art('t-' + n)} alt="" loading="lazy" /></Piece>)}
        <Piece src="ghost-leaning" x={1285} y={560} w={300} className="leaning" />
      </Stage>
      <Words id="packs" lead={lead} title="A crate for every pack" text="Search everything on Modrinth from one box. Every pack gets its own crate, so nothing spills into the next. If a mod it needs is missing, Wisp fetches it." />
    </section>
  )
}

const EVENINGS = [['castle', 'Castle hill', 'Tuesday evening'], ['harbour', 'The harbour', 'Sunday evening'], ['mushroom-wood', 'Mushroom wood', 'Friday night'], ['snow-cabin', 'Snow cabin', 'Last week'], ['cherry-valley', 'Cherry valley', 'Two weeks ago']] as const
// Where each plaque's knot meets the painted rope: across and down, as parts of the rope's width.
const HANGS = [[0.095, 0.087], [0.275, 0.072], [0.5, 0.106], [0.725, 0.073], [0.905, 0.084]]
export function Worlds({ lead }: Lead) {
  const [on, setOn] = useState<number | null>(null)
  const [back, setBack] = useState(false)
  const still = useReducedMotion()
  const ref = useScene((q, _el, place) => {
    // The plaques swing with the speed of the scroll, then settle.
    const swing = q('.plaque-swing').map((p, i) => gsap.quickTo(p, 'rotate', { duration: 0.9 + i * 0.08, ease: 'elastic.out(1, 0.45)' }))
    const st = ScrollTrigger.create({ trigger: place, start: 'top bottom', end: 'bottom top', onUpdate: (s) => { const v = gsap.utils.clamp(-9, 9, s.getVelocity() / 220); swing.forEach((f, i) => f(v * (i % 2 ? 0.7 : 1))) } })
    const rest = () => swing.forEach((f) => f(0))
    ScrollTrigger.addEventListener('scrollEnd', rest)
    return () => { st.kill(); ScrollTrigger.removeEventListener('scrollEnd', rest) }
  })
  return (
    <section className="scene worlds" id="worlds" ref={ref} aria-labelledby="worlds-h">
      <Stage bg="garden" focus={62} />
      <Words id="worlds" lead={lead} title="Every evening, kept" text="Wisp keeps a copy of your world after every play session. Pull a plaque to see the evening it remembers." />
      <div className="rope-line"><div className="rope-run">
        <div className="rope-post" aria-hidden="true"><img src={art('beam')} alt="" /></div><div className="rope-beam" aria-hidden="true" style={{ backgroundImage: `url(${art('beam')})` }} />
        <img className="rope" src={art('rope-streamers')} alt="" loading="lazy" aria-hidden="true" />
        <ul className="plaques">
          {EVENINGS.map(([id, name, when], i) => (
            <li key={id} className="plaque-swing" style={{ '--x': HANGS[i][0], '--y': HANGS[i][1] } as React.CSSProperties}>
              <motion.div className="plaque" animate={on === i ? { y: 0, scale: 1.14 } : { y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} style={{ zIndex: on === i ? 3 : 1 }}>
                <button aria-expanded={on === i} onClick={() => { setOn(on === i ? null : i); setBack(false) }}>
                  <img className="plaque-wood" src={art('plaque')} alt="" loading="lazy" /><img className="plaque-art" src={art('w-' + id)} alt="" loading="lazy" />
                  <span className="plaque-name">{name}</span><span className="plaque-when">{when}</span>
                </button>
                <AnimatePresence>{on === i && <motion.div className="plaque-go" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}><button className="px-button small" onClick={() => setBack(true)}>{back ? 'Back in that evening' : 'Go back to here'}</button></motion.div>}</AnimatePresence>
              </motion.div>
            </li>
          ))}
        </ul></div>
      </div>
      <p className="sr" role="status">{back && on !== null ? `This example is back at ${EVENINGS[on][1]}, ${EVENINGS[on][2]}.` : ''}</p>
    </section>
  )
}

export function Skins({ lead }: Lead) {
  const [edge, setEdge] = useState(50)
  const touched = useRef(false)
  const ref = useScene((_, _el, place) => { ScrollTrigger.create({ trigger: place, start: 'top 60%', end: 'bottom 55%', scrub: true, onUpdate: (s) => { if (!touched.current) setEdge(Math.round(12 + s.progress * 76)) } }) })
  return (
    <section className="scene skins" id="skins" ref={ref} aria-labelledby="skins-h">
      <Stage bg="room" focus={56}>
        <Piece src="rack" x={1270} y={790} w={440} />
        {['tunic', 'dungarees', 'robe', 'cloak'].map((n, i) => <Piece key={n} x={1128 + i * 92} y={690 + (i === 1 || i === 2 ? 8 : 0)} w={84}><img className="hang" style={{ '--d': `${-i * 0.9}s` } as React.CSSProperties} src={art('outfit-' + n)} alt="" loading="lazy" /></Piece>)}
        <Piece x={800} y={778} w={330} className="traveller" style={{ '--edge': `${edge}%` } as React.CSSProperties}>
          <img src={art('traveller-blank')} alt="" loading="lazy" /><img className="painted" src={art('traveller-painted')} alt="" loading="lazy" /><i className="wipe" />
          <img className="painter" src={art('ghost-brush')} alt="" loading="lazy" />
        </Piece>
      </Stage>
      <Words id="skins" lead={lead} title="Dress for the road" text="Paint your own skin in 3D, in layers, one pixel at a time. Turn it, pose it, save it."><label className="paint"><span>Paint the traveller</span><input type="range" min={0} max={100} value={edge} onChange={(e) => { touched.current = true; setEdge(Number(e.target.value)) }} /></label>
        <p className="note">To wear it in the game, save it and upload it on minecraft.net.</p></Words>
    </section>
  )
}

const SEATS: [string, string, string, number, number, number, string, number, number, number][] = [
  ['headband', 'Arlo', 'In Wisp', 610, 548, 165, 'log-straight', 610, 590, 210], ['mask', 'Mika', 'Away', 985, 548, 165, 'log-straight', 985, 590, 210],
  ['hat', 'Juniper', 'Painting a skin', 370, 665, 205, 'log-left', 370, 735, 250], ['blanket', 'Rowan', 'Playing a pack', 1225, 665, 205, 'log-right', 1225, 735, 250],
]
export function Friends({ lead }: Lead) {
  const [up, setUp] = useState(false)
  const ref = useScene((q, _el, place) => {
    ScrollTrigger.create({ trigger: place, start: 'top 25%', end: 'bottom 40%', onToggle: (s) => setUp(s.isActive) })
    gsap.from(q('.tag'), { autoAlpha: 0, y: 16, stagger: 0.12, duration: 0.5, scrollTrigger: { trigger: place, start: 'top 25%' } })
  })
  useEffect(() => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) setUp(true) }, [])
  return (
    <section className="scene friends" id="friends" ref={ref} aria-labelledby="friends-h">
      <Stage bg="clearing" focus={50}>
        {SEATS.slice(0, 2).map((s) => <Seat key={s[0]} s={s} up={up} />)}
        <div className="fire-glow" />
        <Piece src="fire-ring" x={800} y={740} w={290} />
        <Piece x={800} y={682} w={125} className="flames">{['tall', 'left', 'low'].map((f) => <img key={f} src={art('flame-' + f)} alt="" loading="lazy" />)}</Piece>
        {SEATS.slice(2).map((s) => <Seat key={s[0]} s={s} up={up} />)}
        <Piece src="log-cushion" x={800} y={882} w={320} />
      </Stage>
      <Words id="friends" lead={lead} title="There is a seat for you" text="Add a friend with a code, see who is around, and gather a party. Friends stays off until you turn it on." />
    </section>
  )
}
function Seat({ s: [g, name, doing, x, y, w, log, lx, ly, lw], up }: { s: (typeof SEATS)[number]; up: boolean }) {
  return (
    <>
      <Piece src={log} x={lx} y={ly} w={lw} />
      <Piece x={x} y={y} w={w} className={`friend ${up ? 'is-up' : ''}`}><img className="sit" src={art('sit-' + g)} alt="" loading="lazy" /><img className="wave" src={art('wave-' + g)} alt="" loading="lazy" /><span className="tag"><b>{name}</b>{doing}</span></Piece>
    </>
  )
}

export function Servers({ lead }: Lead) {
  const ref = useScene((q, _el, place) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: place, start: 'top 55%', end: 'top -5%', scrub: true } })
    tl.to(q('.door-a'), { xPercent: -96, ease: 'power1.inOut', duration: 1 }, 0).to(q('.door-b'), { xPercent: 96, ease: 'power1.inOut', duration: 1 }, 0)
      .from(q('.guest'), { yPercent: 60, autoAlpha: 0, stagger: 0.12, ease: 'back.out(1.6)', duration: 0.5 }, 0.5)
    q('.shade').forEach((s, i) => gsap.fromTo(s, { xPercent: i % 2 ? 90 : -90 }, { xPercent: i % 2 ? -60 : 60, ease: 'none', scrollTrigger: { trigger: place, start: 'top bottom', end: 'bottom top', scrub: true } }))
  })
  return (
    <section className="scene servers" id="servers" ref={ref} aria-labelledby="servers-h">
      <Stage focus={62}>
        <div className="tea-room"><img src={art('tea-room')} alt="" loading="lazy" />
          <i className="guest" style={{ left: '37%', bottom: '46%' }}><img src={art('ghost-teal')} alt="" loading="lazy" /></i><i className="guest" style={{ left: '56%', bottom: '46%' }}><img src={art('ghost-tea')} alt="" loading="lazy" /></i>
          <i className="guest" style={{ left: '34%', bottom: '18%' }}><img src={art('ghost-pink')} alt="" loading="lazy" /></i><i className="guest" style={{ left: '59%', bottom: '18%' }}><img src={art('ghost-red')} alt="" loading="lazy" /></i>
        </div>
        <div className="doors"><img className="door-a" src={art('door')} alt="" loading="lazy" /><img className="door-b" src={art('door')} alt="" loading="lazy" /></div>
        <img className="stage-front" src={art('tea-front')} alt="" loading="lazy" />
        <Piece src="shadow-box" x={300} y={690} w={185} className="shade" /><Piece src="shadow-hat" x={780} y={690} w={150} className="shade" /><Piece src="shadow-leaf" x={1370} y={690} w={115} className="shade" />
        <Piece x={870} y={850} w={215} className="host"><img className="bob" src={art('host-wave')} alt="" loading="lazy" /></Piece>
      </Stage>
      <Words id="servers" className="on-paper" lead={lead} soon title="Your computer is the tea house" text="Host a server from your own machine. Friends type its code and walk in, with the right mods."><p className="code" aria-label="An example server code">WISP-4K7D-M2QX</p></Words>
    </section>
  )
}

export function Sync({ lead }: Lead) {
  const ref = useScene((q, _el, place) => {
    const s = { trigger: place, start: 'top 70%', end: 'bottom 40%', scrub: true }
    const w = () => (q('.stage')[0] as HTMLElement).offsetWidth
    gsap.fromTo(q('.boat'), { x: () => -w() * 0.2 }, { x: () => w() * 0.2, ease: 'none', scrollTrigger: { ...s, invalidateOnRefresh: true } })
    q('.sea').forEach((c, i) => gsap.fromTo(c, { xPercent: i % 2 ? -5 : 5, yPercent: 14 + i * 16 }, { xPercent: i % 2 ? 5 : -5, yPercent: -6 - i * 9, ease: 'none', scrollTrigger: { trigger: place, start: 'top bottom', end: 'bottom top', scrub: true } }))
    gsap.from(q('.peak'), { yPercent: 14, ease: 'none', scrollTrigger: { trigger: place, start: 'top bottom', end: 'center center', scrub: true } })
  })
  return (
    <section className="scene sync" id="sync" ref={ref} aria-labelledby="sync-h">
      <Stage bg="sky" focus={50}>
        <Strip src="clouds-thin" className="sea sea-1" />
        <Piece src="peak-left" x={250} y={900} w={470} className="peak" /><Piece src="peak-right" x={1350} y={900} w={470} className="peak" />
        <Strip src="clouds-medium" className="sea sea-2" />
        <Piece x={800} y={670} w={260} className="boat"><img className="bob" src={art('crate-boat')} alt="" loading="lazy" /></Piece>
        <Strip src="clouds-big" className="sea sea-3" />
      </Stage>
      <Words id="sync" className="center" lead={lead} title="Leave here. Arrive there." text="Pick a cloud folder you already use. Your worlds, settings and server lists follow you to your other computer." />
    </section>
  )
}
