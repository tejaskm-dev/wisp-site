import type Lenis from 'lenis'
/** The one smooth scroller, when there is one. */
export const scroller: { lenis: Lenis | null } = { lenis: null }
export function goTo(y: number, now = false) {
  if (scroller.lenis) scroller.lenis.scrollTo(y, { immediate: now, force: true })
  else window.scrollTo({ top: y, behavior: 'instant' })
}
/** Where a section starts. On wide screens the sections share one view, and an empty slot holds their place in the scroll. */
export function placeOf(id: string) {
  const slot = document.querySelector<HTMLElement>(`[data-slot="${id}"]`)
  const el = slot?.offsetHeight ? slot : document.getElementById(id)
  if (!el) return null
  if (el.classList.contains('arrives')) return el.getBoundingClientRect().top + window.scrollY + window.innerHeight * 0.17
  return el.getBoundingClientRect().top + window.scrollY - (slot?.offsetHeight ? 0 : 56)
}
