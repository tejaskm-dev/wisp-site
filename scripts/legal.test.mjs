// node --no-warnings scripts/legal.test.mjs
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { LEGAL, worthSaving } from '../lib/legal.ts'
assert.ok(worthSaving(LEGAL, LEGAL))
assert.ok(worthSaving({ ...LEGAL, updated: '1 January 2030' }, LEGAL))
assert.ok(!worthSaving({ ...LEGAL, updated: '1 January 2020' }, LEGAL)) // an older one never replaces a newer one
assert.ok(!worthSaving({ ...LEGAL, documents: LEGAL.documents.slice(0, 1) }, LEGAL))
assert.ok(!worthSaving({ message: 'Not Found' }, LEGAL))
for (const d of LEGAL.documents) for (const n of d.short) assert.ok(existsSync(new URL(`../public/art/note-${n.ghost}.webp`, import.meta.url)), n.ghost)
console.log('ok: the policy and the terms are whole, and only newer ones are taken')
