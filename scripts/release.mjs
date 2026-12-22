// Saves the list of public versions into the site. Runs before every build; without a connection the saved list stays.
import { writeFileSync } from 'node:fs'
import { latest, readReleases, RELEASES_API } from '../lib/releases.ts'
try {
  const all = readReleases(await (await fetch(RELEASES_API, { signal: AbortSignal.timeout(15000) })).json())
  if (!latest(all)) throw new Error('no complete public version in the answer')
  writeFileSync(new URL('../lib/releases.json', import.meta.url), JSON.stringify(all, null, 1) + '\n')
  console.log('Public versions:', all.map((r) => `${r.version} (${Object.keys(r.files).length} files)`).join(', '))
} catch (e) { console.warn('Kept the saved version list:', e.message) }
