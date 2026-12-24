import saved from './legal.json' with { type: 'json' }

export type Block = { text: string } | { list: string[] } | { who: { name: string; why: string; when: string }[] }
export type LegalDocument = { id: string; title: string; tagline: string; short: { ghost: string; title: string; text: string }[]; sections: { id: string; title: string; blocks: Block[] }[] }
export type Legal = { updated: string; contact: string; documents: LegalDocument[] }

/** The privacy policy and the terms, the same words Wisp itself shows (scripts/legal.mjs saves them here). */
export const LEGAL = saved as unknown as Legal
export const legalDocument = (id: 'privacy' | 'terms') => LEGAL.documents.find((d) => d.id === id)!

/** Whether what was fetched is whole, and not older than what is already here. */
export function worthSaving(fetched: Legal, now: Legal) {
  const whole = !!fetched?.contact && ['privacy', 'terms'].every((id) => {
    const d = fetched.documents?.find((one) => one.id === id)
    return !!d?.title && d.short?.length > 0 && d.sections?.length > 0
  })
  return whole && Date.parse(fetched.updated) >= Date.parse(now.updated)
}
