import type { FileId, Release } from '@/lib/releases'

const ALL: [string, [FileId, string][]][] = [
  ['Mac', [['mac-arm', 'M1 or newer'], ['mac-intel', 'Intel']]],
  ['Windows', [['win-x64', 'Most computers'], ['win-arm', 'ARM']]],
  ['Linux', [['appimage-x64', 'AppImage'], ['deb-x64', 'Debian, Ubuntu'], ['rpm-x64', 'Fedora, openSUSE'], ['appimage-arm', 'AppImage, ARM'], ['deb-arm', 'Debian, Ubuntu, ARM'], ['rpm-arm', 'Fedora, openSUSE, ARM']]],
  ['Android', [['android', 'Android 8 or newer']]],
]
/** Every installer of one version, by computer. */
export function Files({ release, level: H = 'h3' }: { release: Release; level?: 'h3' | 'h4' }) {
  return <div className="all-grid">{ALL.map(([name, files]) => {
    const here = files.filter(([k]) => release.files[k]); if (!here.length) return null
    return <div key={name}><H>{name}</H><ul>{here.map(([k, label]) => <li key={k}><a href={release.files[k]!.url} aria-label={`Wisp ${release.version} for ${name}, ${label}`}>{label}</a> <span>{release.files[k]!.mb} MB</span></li>)}</ul></div>
  })}</div>
}
