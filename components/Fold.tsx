'use client'
import { useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/** A question or a list that unrolls. It is a plain <details>, so it still opens without scripts; this only adds the movement. */
export function Fold({ title, open, className = '', children }: { title: React.ReactNode; open?: boolean; className?: string; children: React.ReactNode }) {
  const box = useRef<HTMLDetailsElement>(null), inner = useRef<HTMLDivElement>(null), run = useRef<Animation | null>(null)
  const toggle = (e: React.MouseEvent) => {
    const el = box.current!, body = inner.current!
    if (!body.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) { if (el.open) delete el.dataset.unrolled; else el.dataset.unrolled = ''; return }
    e.preventDefault()
    const opening = !('unrolled' in el.dataset)
    // Turning round halfway starts from wherever it is now.
    const from = el.open ? body.offsetHeight : 0
    run.current?.cancel()
    el.open = true
    if (opening) el.dataset.unrolled = ''; else delete el.dataset.unrolled
    const to = opening ? body.scrollHeight : 0
    const a = body.animate({ height: [`${from}px`, `${to}px`], opacity: opening ? [from ? 1 : 0, 1] : [1, 0] }, { duration: 260 + Math.min(220, Math.abs(to - from) * 0.5), easing: opening ? 'cubic-bezier(0.2, 0.9, 0.3, 1)' : 'cubic-bezier(0.4, 0, 0.6, 1)' })
    run.current = a
    a.onfinish = () => { run.current = null; if (!opening) el.open = false; ScrollTrigger.refresh() }
  }
  return (
    <details ref={box} className={`unroll ${className}`} open={open} data-unrolled={open ? '' : undefined}>
      <summary onClick={toggle}><i className="unroll-mark" aria-hidden="true" />{title}</summary>
      <div className="unroll-body" ref={inner}>{children}</div>
    </details>
  )
}
