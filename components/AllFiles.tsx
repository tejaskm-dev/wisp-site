'use client'
import Link from 'next/link'
import { useReleases } from '@/lib/useReleases'
import { Files } from './Files'

export function AllFiles() {
  const { latest } = useReleases()
  return (
    <section className="all-files" aria-labelledby="all">
      <h2 id="all">Every download</h2>
      <p>Wisp {latest.version}, the newest. <Link className="tap" href="/versions/">See all versions</Link></p>
      <Files release={latest} />
    </section>
  )
}
