'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { art } from '@/lib/art'
import { findSystem, type System } from '@/lib/system'
import type { FileId } from '@/lib/releases'
import { useReleases } from '@/lib/useReleases'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Stage } from './Stage'

type File = FileId
type Desk = 'mac' | 'windows' | 'linux'
const NAME: Record<Desk, string> = { mac: 'Mac', windows: 'Windows', linux: 'Linux' }
const KINDS: Record<Desk, [string, string][]> = { mac: [['arm', 'M1 or newer'], ['intel', 'Intel']], windows: [], linux: [['appimage', 'AppImage'], ['deb', 'Debian, Ubuntu'], ['rpm', 'Fedora, openSUSE']] }
const STEPS: Record<string, [string, string, string?][]> = {
  mac: [['step-open-file', 'Open the file'], ['step-drag-ghost', 'Drag Wisp to Applications'], ['step-shield', 'Choose Open Anyway', 'Only if your Mac asks. It is in System Settings, Privacy & Security.']],
  windows: [['step-open-file', 'Open the file'], ['step-shield', 'Choose More info, then Run anyway', 'Only if Windows asks.'], ['step-window', 'Follow the installer']],
  appimage: [['step-folder', 'Allow it to run', 'Right-click the file, Properties, then allow it to run as a program.'], ['step-open-file', 'Open it']],
  deb: [['step-open-file', 'Open the file'], ['step-window', 'Press Install']],
  rpm: [['step-open-file', 'Open the file'], ['step-window', 'Press Install']],
}
const LANTERNS = Array.from({ length: 20 }, (_, i) => ({ n: ['lantern-tall', 'lantern-squat', 'lantern-round', 'lantern-tilted', 'ghost-riding', 'lantern-tall', 'lantern-round', 'ghost-hugging', 'lantern-tilted', 'ghost-peeking'][i % 10], x: i % 2 ? 2 + ((i * 47) % 30) : 68 + ((i * 53) % 29), size: 2 + ((i * 29) % 10) * 0.55, t: 26 + ((i * 17) % 22), d: -((i * 13.7) % 48) }))

export function DownloadLantern({ heading: H }: { heading: 'h1' | 'h2' }) {
  const release = useReleases().latest
  const [system, setSystem] = useState<System | null>(null)
  const [arm, setArm] = useState(false)
  const [kind, setKind] = useState('')
  const [done, setDone] = useState(false)
  const [help, setHelp] = useState(false)
  const [said, setSaid] = useState('')
  const [lit, setLit] = useState(false)
  const root = useRef<HTMLElement>(null)
  const still = useReducedMotion()
  useEffect(() => { findSystem().then((f) => { setSystem(f.system); setArm(f.arm) }) }, [])
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setLit(true) }, { threshold: 0.3 })
    io.observe(root.current!); return () => io.disconnect()
  }, [])
  // At the end of the walk the clouds are shut. They drift apart, and the lantern swells up through the gap.
  useEffect(() => {
    if (H !== 'h2') return
    gsap.registerPlugin(ScrollTrigger)
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(root.current!)
      gsap.timeline({ scrollTrigger: { trigger: q('.lantern-wrap')[0], start: 'top 55%', toggleActions: 'play none none reverse' } })
        .from(q('.bank.r'), { xPercent: (i) => [-34, -46, -40][i], duration: 2.4, ease: 'power2.inOut', stagger: 0.12 }, 0)
        .from(q('.bank.l'), { xPercent: (i) => [34, 46, 40][i], duration: 2.4, ease: 'power2.inOut', stagger: 0.12 }, 0)
        .from(q('.lantern'), { scale: 0.55, yPercent: 16, duration: 1.5, ease: 'back.out(1.5)' }, 0.75)
        .from(q('.dl-foot'), { opacity: 0, y: 40, duration: 0.6, ease: 'power3.out' }, 1.7)
    }, root.current!)
    return () => mm.revert()
  }, [H])
  const desk = system === 'mac' || system === 'windows' || system === 'linux' ? system : null
  const chosen = desk ? kind || KINDS[desk][0]?.[0] || '' : ''
  const file: File | null = desk === 'mac' ? (chosen === 'intel' ? 'mac-intel' : 'mac-arm') : desk === 'windows' ? (arm ? 'win-arm' : 'win-x64') : desk === 'linux' ? (`${chosen}-${arm ? 'arm' : 'x64'}` as File) : null
  const pick = (s: Desk) => { setSystem(s); setKind(''); setDone(false); setHelp(false) }
  const send = async () => {
    const url = new URL(`${process.env.NEXT_PUBLIC_BASE || ''}/download/`, location.origin).href
    if (navigator.share) { try { await navigator.share({ title: 'Wisp', url }) } catch { /* They closed the sheet. */ } return }
    try { await navigator.clipboard.writeText(url); setSaid('Link copied. Open it on your computer.') } catch { setSaid(url) }
  }
  const steps = desk ? STEPS[desk === 'linux' ? chosen : desk] : []
  return (
    <section className={`scene download ${H === 'h2' ? 'arrives' : ''}`} id="download" ref={root} data-lit={lit || undefined} data-done={done || undefined} aria-labelledby="download-h">
      <Stage bg="hill" focus={56} />
      <div className="river" aria-hidden="true">{LANTERNS.map((l, i) => <i key={i} style={{ left: `${l.x}%`, width: `${l.n.startsWith('ghost') ? Math.max(l.size, 4.5) * 1.3 : l.size}vw`, '--t': `${l.t}s`, '--d': `${l.d}s` } as React.CSSProperties}><img src={art(l.n)} alt="" loading="lazy" /></i>)}</div>
      <img className="dl-branch" src={art('branch-right')} alt="" aria-hidden="true" loading="lazy" /><img className="dl-shrub a" src={art('shrub')} alt="" aria-hidden="true" loading="lazy" /><img className="dl-shrub b" src={art('shrub')} alt="" aria-hidden="true" loading="lazy" />
      <div className="lantern-wrap">
        <div className="lantern">
          <div className="lantern-paper" aria-hidden="true"><img src={art('giant-lantern')} alt="" /><img className="draped" src={art('ghost-draped')} alt="" /></div>
          <div className="paper">
            <H id="download-h">{done ? 'On its way' : 'Get Wisp'}</H>
            {system === null && <p className="lead">Free for Mac, Windows and Linux.</p>}
            {desk && file && <>
              <p className="lead">{done ? 'Look in your Downloads folder.' : `Looks like you’re on ${desk === 'mac' ? 'a Mac' : NAME[desk]}.`}</p>
              <a className="px-button big" href={release.files[file].url} onClick={() => setDone(true)}>{done ? 'Download again' : `Download for ${NAME[desk]}`}</a>
              <p className="size">Free. Version {release.version}, about {release.files[file].mb} MB.</p>
              {!done && KINDS[desk].length > 0 && <fieldset className="kinds"><legend className="sr">Which kind?</legend>{KINDS[desk].map(([k, label]) => <label key={k} data-on={chosen === k || undefined}><input type="radio" name="kind" checked={chosen === k} onChange={() => setKind(k)} />{label}</label>)}</fieldset>}
              {!done && desk === 'mac' && <><button className="plain" aria-expanded={help} onClick={() => setHelp(!help)}>Not sure which?</button>{help && <p className="tip">Open the Apple menu, then About This Mac. If the line says Chip, choose M1 or newer. If it says Processor, choose Intel.</p>}</>}
            </>}
            {system === 'phone' && <><p className="lead">Wisp runs on Mac, Windows and Linux.</p><button className="px-button big" onClick={send}>Send to my computer</button><p className="size" role="status">{said || 'Free.'}</p></>}
            {system === 'unknown' && <><p className="lead">Which computer is it for?</p><div className="three">{(['mac', 'windows', 'linux'] as Desk[]).map((s) => <button key={s} className="px-button" onClick={() => pick(s)}>{NAME[s]}</button>)}</div></>}
          </div>
        </div>
        <AnimatePresence>
          {done && <motion.ol className="steps" aria-label="What to do next" initial="off" animate="on" transition={{ staggerChildren: still ? 0 : 0.16 }}>
            {steps.map(([pic, title, note], i) => <motion.li key={title} variants={{ off: { opacity: 0, y: still ? 0 : -120, rotate: still ? 0 : i % 2 ? 9 : -9 }, on: { opacity: 1, y: 0, rotate: 0, transition: { type: 'spring', stiffness: 170, damping: 13 } } }}><span className="step-n">{i + 1}</span><img src={art(pic)} alt="" /><b>{title}</b>{note && <small>{note}</small>}</motion.li>)}
          </motion.ol>}
        </AnimatePresence>
      </div>
      {H === 'h2' && <div className="curtain" aria-hidden="true">{['c1', 'c2', 'c3'].flatMap((c) => ['l', 'r'].map((s) => <div key={c + s} className={`bank ${c} ${s}`}><img data-plate="" src={art({ c1: 'cloud-bank-far', c2: 'cloud-bank-mid', c3: 'cloud-bank' }[c]!)} alt="" /></div>))}</div>}
      <div className="dl-foot">
        <p className="honest">Set up packs and skins today. Playing opens once Microsoft approves sign-in.</p>
        <p className="others">{(['mac', 'windows', 'linux'] as Desk[]).filter((s) => s !== desk).map((s) => <button key={s} className="plain" onClick={() => pick(s)}>{NAME[s]}</button>)}{desk && <button className="plain" onClick={send}>Copy a link for another computer</button>}{done && <a className="plain" href="mailto:wisplaunchercontact@gmail.com">I need help</a>}<Link className="plain" href="/versions/">All versions</Link></p>
        {desk && said && <p role="status">{said}</p>}
      </div>
    </section>
  )
}
