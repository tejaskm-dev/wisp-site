// Which Wisp versions the site offers. The build script and the page itself both read GitHub through this.
const REPO = 'tejaskm-dev/wisp-launcher'
export const RELEASES_API = `https://api.github.com/repos/${REPO}/releases?per_page=100`
export type FileId = 'mac-arm' | 'mac-intel' | 'win-x64' | 'win-arm' | 'appimage-x64' | 'appimage-arm' | 'deb-x64' | 'deb-arm' | 'rpm-x64' | 'rpm-arm' | 'android'
export type Release = { version: string; date: string; page: string; news: string[]; files: Partial<Record<FileId, { url: string; mb: number }>> }
/** Versions before 0.4.0 have no Android app, so a version is whole without one. */
export type FullRelease = Release & { files: Record<Exclude<FileId, 'android'>, { url: string; mb: number }> }

const names = (v: string): Record<FileId, string> => ({
  'mac-arm': `Wisp_${v}_aarch64.dmg`, 'mac-intel': `Wisp_${v}_x64.dmg`,
  'win-x64': `Wisp_${v}_x64-setup.exe`, 'win-arm': `Wisp_${v}_arm64-setup.exe`,
  'appimage-x64': `Wisp_${v}_amd64.AppImage`, 'appimage-arm': `Wisp_${v}_aarch64.AppImage`,
  'deb-x64': `Wisp_${v}_amd64.deb`, 'deb-arm': `Wisp_${v}_arm64.deb`,
  'rpm-x64': `Wisp-${v}-1.x86_64.rpm`, 'rpm-arm': `Wisp-${v}-1.aarch64.rpm`,
  android: `Wisp_${v}_android.apk`,
})
type Raw = { tag_name?: string; draft?: boolean; published_at?: string; body?: string; assets?: { name: string; size: number; state?: string }[] }
const order = (v: string) => v.split('.').map(Number).reduce((a, n) => a * 1000 + n, 0)
export const newer = (a: string, b: string) => order(a) > order(b)

/** The headings under "What's new", without the ones that are about tester builds. */
function news(body = '') {
  const part = body.split(/^### What's new\s*$/m)[1]?.split(/^---\s*$/m)[0] ?? ''
  return [...part.matchAll(/^- \*\*(.+?)\*\*(.*)$/gm)].filter((m) => m[1] !== 'Fixed' && !/tester/i.test(m[0])).map((m) => m[1].replace(/`/g, ''))
}

/**
 * Public versions only, newest first. GitHub marks every Wisp release so far as a preview, so that mark says nothing.
 * What counts is a plain version tag (v1.2.3) and installers with their exact public names. Tester builds have neither:
 * they are locked files under the "updater" tag.
 */
export function readReleases(raw: unknown): Release[] {
  if (!Array.isArray(raw)) return []
  return (raw as Raw[]).flatMap((r) => {
    const version = /^v(\d+\.\d+\.\d+)$/.exec(r.tag_name ?? '')?.[1]
    if (!version || r.draft || !r.published_at) return []
    const files: Release['files'] = {}
    for (const [id, name] of Object.entries(names(version)) as [FileId, string][]) {
      const a = r.assets?.find((x) => x.name === name && (x.state ?? 'uploaded') === 'uploaded')
      if (a) files[id] = { url: `https://github.com/${REPO}/releases/download/v${version}/${name}`, mb: Math.round(a.size / 1e6) }
    }
    if (!Object.keys(files).length) return []
    return [{ version, date: r.published_at.slice(0, 10), page: `https://github.com/${REPO}/releases/tag/v${version}`, news: news(r.body), files }]
  }).sort((a, b) => order(b.version) - order(a.version))
}
/** The newest version with an installer for every computer, so one that is still uploading is never offered. */
export const latest = (all: Release[]) => all.find((r) => Object.keys(names('')).every((k) => k === 'android' || r.files[k as FileId])) as FullRelease | undefined
