// node --no-warnings scripts/release.test.mjs
import assert from 'node:assert/strict'
import { latest, readReleases } from '../lib/releases.ts'
const full = (v) => [`Wisp_${v}_aarch64.dmg`, `Wisp_${v}_x64.dmg`, `Wisp_${v}_x64-setup.exe`, `Wisp_${v}_arm64-setup.exe`, `Wisp_${v}_amd64.AppImage`, `Wisp_${v}_aarch64.AppImage`, `Wisp_${v}_amd64.deb`, `Wisp_${v}_arm64.deb`, `Wisp-${v}-1.x86_64.rpm`, `Wisp-${v}-1.aarch64.rpm`].map((name) => ({ name, size: 9e6, state: 'uploaded' }))
const r = (tag, assets, more = {}) => ({ tag_name: tag, draft: false, prerelease: true, published_at: '2026-12-22T00:00:00Z', body: "### What's new\n\n- **Good thing**: yes\n- **Tester codes**: no\n- **Fixed**: x\n---\n- **Not this**", assets, ...more })
const all = readReleases([r('v0.9.0', full('0.9.0')), r('v0.10.0', full('0.10.0')), r('v0.11.0', full('0.11.0').slice(0, 4)), r('v0.12.0', full('0.12.0'), { draft: true }), r('v0.2.31-tester', full('0.2.31-tester')), r('updater', [{ name: 'tester-31-darwin-aarch64-app.bin', size: 1 }, ...full('0.2.31')]), r('v0.13.0', [{ name: 'Wisp_0.13.0_tester_x64.dmg', size: 1 }])])
assert.deepEqual(all.map((x) => x.version), ['0.11.0', '0.10.0', '0.9.0'])
assert.equal(latest(all).version, '0.10.0') // 0.11.0 is still uploading
assert.deepEqual(all[0].news, ['Good thing'])
assert.deepEqual(readReleases({ message: 'rate limit' }), [])
const app = readReleases([r('v0.4.0', [...full('0.4.0'), { name: 'Wisp_0.4.0_android.apk', size: 22131655 }, { name: 'Wisp_0.4.0_android_arm64-v8a.apk', size: 13e6 }]), r('v0.3.4', full('0.3.4'))])
assert.deepEqual(app[0].files.android, { url: 'https://github.com/tejaskm-dev/wisp-launcher/releases/download/v0.4.0/Wisp_0.4.0_android.apk', mb: 22 })
assert.equal(app[1].files.android, undefined) // older versions are whole without the app
assert.equal(latest(app).version, '0.4.0')
console.log('ok: public versions only, newest complete one first')
