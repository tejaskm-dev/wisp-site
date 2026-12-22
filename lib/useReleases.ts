'use client'
import { useEffect, useSyncExternalStore } from 'react'
import baked from './releases.json'
import { latest, newer, readReleases, RELEASES_API, type FullRelease, type Release } from './releases'

// The list saved when the site was built shows at once. Then GitHub is asked for the list as it is now, so a new
// version is offered the moment it is out. If GitHub does not answer, the saved list stays.
const first = baked as Release[]
let now = first, asked = false
const watchers = new Set<() => void>()
const KEEP = 'wispReleases', FRESH = 10 * 60_000
const take = (list: Release[]) => { const a = latest(list), b = latest(now); if (!a || (b && newer(b.version, a.version))) return; now = list; watchers.forEach((w) => w()) }
async function ask() {
  if (asked) return
  asked = true
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEEP) ?? 'null')
    if (kept && Date.now() - kept.at < FRESH) return take(kept.list)
  } catch { /* Storage can be off. */ }
  try {
    const answer = await fetch(RELEASES_API, { signal: AbortSignal.timeout(8000), credentials: 'omit', referrerPolicy: 'no-referrer' })
    if (!answer.ok) return
    const list = readReleases(await answer.json())
    take(list)
    try { sessionStorage.setItem(KEEP, JSON.stringify({ at: Date.now(), list })) } catch { /* Same. */ }
  } catch { /* Offline or slow: the saved list is fine. */ }
}
const watch = (w: () => void) => { watchers.add(w); return () => { watchers.delete(w) } }
export function useReleases() {
  const all = useSyncExternalStore(watch, () => now, () => first)
  useEffect(() => { ask() }, [])
  return { all, latest: latest(all) as FullRelease }
}
/** True until a public version newer than 0.2.0 is out: those parts are built, but not in today's download. */
export const useNext = () => !newer(useReleases().latest.version, '0.2.0')
