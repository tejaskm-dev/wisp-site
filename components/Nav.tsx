'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { art } from '@/lib/art'
import { PLACES } from '@/lib/places'

/** The beam of a gate, with a sign for each place. A sign shows you where it leads before you go. */
export function Nav() {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const [up, setUp] = useState(false)
  const [end, setEnd] = useState(false)
  const head = useRef<HTMLElement>(null)

  useEffect(() => { setOpen(false); setUp(false) }, [path])
  // Signs fold up while you read on, and drop back the moment you turn around.
  useEffect(() => {
    let last = scrollY
    const on = () => { const d = scrollY - last; if (Math.abs(d) < 8) return; setUp(d > 0 && scrollY > 240); last = scrollY }
    addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on)
  }, [])
  // The footer has lanterns for the same places, so the signs stay folded while it is on screen.
  useEffect(() => {
    const foot = document.querySelector('.foot'); if (!foot) return
    const io = new IntersectionObserver(([e]) => setEnd(e.isIntersecting), { rootMargin: '0px 0px -45% 0px' })
    io.observe(foot); return () => io.disconnect()
  }, [path])
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); head.current?.querySelector<HTMLElement>('.top-toggle')?.focus() } }
    const page = document.documentElement; page.style.overflow = 'hidden'
    addEventListener('keydown', key); return () => { page.style.overflow = ''; removeEventListener('keydown', key) }
  }, [open])

  return (
    <header className="top" ref={head} data-up={((up || end) && !open) || undefined} data-open={open || undefined}>
      <div className="top-beam" aria-hidden="true" style={{ backgroundImage: `url(${art('beam')})` }} />
      <Link href="/" className="top-logo"><img src={art('wordmark')} alt="Wisp home" width={240} height={112} /></Link>
      <button className="top-toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <nav id="menu" aria-label="Main">
        <ul>
          {PLACES.map((p, i) => {
            const here = path.startsWith(`/${p.id}`)
            return (
              <li key={p.id} className="sign" style={{ '--i': i } as React.CSSProperties}>
                <Link href={`/${p.id}/`} aria-current={here ? 'page' : undefined}>
                  <img className="sign-wood" src={art(here ? 'plate-paper' : 'plate-dark')} alt="" /><b>{p.name}</b>
                  <span className="peek"><span className={`peek-art peek-${p.id}`}><img src={art(p.id === 'looks' ? p.bg : p.bg + '-s')} alt="" loading="lazy" /><img src={art(p.who)} alt="" loading="lazy" /></span><span className="peek-line">{p.line}</span></span>
                </Link>
              </li>
            )
          })}
        </ul>
        <Link href="/download/" className="px-button small" aria-current={path.startsWith('/download') ? 'page' : undefined}><img src={art('lantern-squat')} alt="" />Get Wisp</Link>
      </nav>
    </header>
  )
}
