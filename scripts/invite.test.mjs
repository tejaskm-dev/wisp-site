import assert from 'node:assert/strict'
import { openInWisp, readInvite } from '../lib/invite.ts'

assert.deepEqual(readInvite('#K7M2-9QXA-4F2P'), { code: 'K7M2-9QXA-4F2P', to: 'friend' })
assert.deepEqual(readInvite('#wisp-7k2m-9qxa-4f2p'), { code: 'WISP-7K2M-9QXA-4F2P', to: 'server' })
for (const bad of ['', '#', '#K7M2-9QXA', '#K7M2-9QXA-4F2P-4F2P', '#javascript:alert(1)', '#K7M2-9QXA-4F2P?x=1', '#<b>K7M2-9QXA-4F2P']) assert.equal(readInvite(bad), null, bad)
assert.equal(openInWisp(readInvite('#WISP-7K2M-9QXA-4F2P')), 'wisp://invite/WISP-7K2M-9QXA-4F2P')
console.log('Invite links: fine')
