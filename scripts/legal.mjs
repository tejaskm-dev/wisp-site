// Saves the privacy policy and the terms into the site, from the file Wisp's own apps show them from.
// Runs before every build and takes what is in the launcher's main branch; without a connection, or
// while that is older, the saved copy stays. To take them from a folder instead:
//   node --no-warnings scripts/legal.mjs ../wisp-launcher/legal/legal.json
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
const SOURCE = 'https://raw.githubusercontent.com/tejaskm-dev/wisp-launcher/main/legal/legal.json'
const here = new URL('../lib/legal.json', import.meta.url)
try {
  const from = process.argv[2]
  let text
  if (from) text = readFileSync(from, 'utf8')
  else {
    const answer = await fetch(SOURCE, { signal: AbortSignal.timeout(15000) })
    if (!answer.ok) throw new Error(`the launcher's main branch answered ${answer.status}`)
    text = await answer.text()
  }
  const fetched = JSON.parse(text)
  if (!from || existsSync(here)) {
    const { worthSaving, LEGAL } = await import('../lib/legal.ts')
    if (!worthSaving(fetched, LEGAL)) throw new Error('what was fetched is older or not whole')
  }
  writeFileSync(here, JSON.stringify(fetched, null, 1) + '\n')
  console.log('Privacy policy and terms of', fetched.updated)
} catch (e) { console.warn('Kept the saved privacy policy and terms:', e.message) }
