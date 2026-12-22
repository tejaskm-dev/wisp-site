'use client'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { art } from '@/lib/art'
import { goTo, placeOf } from '@/lib/scroll'

const STOPS = [['looks', 'Looks'], ['packs', 'Packs'], ['worlds', 'Worlds'], ['skins', 'Skins'], ['friends', 'Friends'], ['servers', 'Servers'], ['sync', 'Sync'], ['download', 'Get Wisp']] as const

/** A lantern on a rail, for a mouse. Touch screens keep their own bar, and keys scroll as they always do. */
export function Scrollbar() {
  const rail = useRef<HTMLDivElement>(null), thumb = useRef<HTMLDivElement>(null), fill = useRef<HTMLDivElement>(null)
  const [stops, setStops] = useState<{ id: string; name: string; at: number }[]>([])
  const path = usePathname()
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const root = document.documentElement, bar = rail.current!, lamp = thumb.current!
    root.dataset.bar = ''
    // Sizes are read when they change, never while scrolling.
    let far = 1, tall = 0
    const max = () => far
    const paint = () => { const p = Math.min(1, scrollY / far); lamp.style.transform = `translate3d(0, ${p * tall}px, 0)`; fill.current!.style.transform = `scaleY(${p})` }
    const measure = () => {
      far = Math.max(1, root.scrollHeight - innerHeight)
      bar.hidden = far <= 4; tall = bar.clientHeight
      setStops(path === '/' ? STOPS.flatMap(([id, name]) => { const y = placeOf(id); return y === null ? [] : [{ id, name, at: Math.min(1, Math.max(0, y / max())) }] }) : [])
      paint()
    }
    let grip: number | null = null
    const at = (y: number) => { const r = bar.getBoundingClientRect(); return Math.min(1, Math.max(0, (y - r.top) / r.height)) }
    const down = (e: PointerEvent) => {
      if (e.button) return
      e.preventDefault()
      const onLamp = lamp.contains(e.target as Node), stop = (e.target as HTMLElement).closest<HTMLElement>('[data-stop]')
      if (stop) { const y = placeOf(stop.dataset.stop!); if (y !== null) goTo(y); return }
      grip = onLamp ? at(e.clientY) - scrollY / max() : 0
      bar.setPointerCapture(e.pointerId); bar.dataset.held = ''
      if (!onLamp) goTo(at(e.clientY) * max())
    }
    const move = (e: PointerEvent) => { if (grip !== null) goTo((at(e.clientY) - grip) * max(), true) }
    const up = () => { grip = null; delete bar.dataset.held }
    const ro = new ResizeObserver(measure); ro.observe(document.body)
    addEventListener('scroll', paint, { passive: true }); addEventListener('resize', measure)
    bar.addEventListener('pointerdown', down); bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up)
    measure()
    return () => { delete root.dataset.bar; ro.disconnect(); removeEventListener('scroll', paint); removeEventListener('resize', measure); bar.removeEventListener('pointerdown', down); bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', up) }
  }, [path])
  return (
    <div className="rail" ref={rail} aria-hidden="true">
      <div className="rail-line"><div className="rail-fill" ref={fill} /></div>
      {stops.map((s) => <div key={s.id} className="rail-stop" data-stop={s.id} style={{ top: `${s.at * 100}%` }}><span>{s.name}</span></div>)}
      <div className="rail-lamp" ref={thumb}><img src={art('lantern-tall')} alt="" draggable={false} /></div>
    </div>
  )
}
