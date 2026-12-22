import { Hero } from '@/components/Hero'
import { Friends, Looks, Packs, Servers, Skins, Sync, Worlds } from '@/components/Sections'
import { DownloadLantern } from '@/components/DownloadLantern'
import { Journey } from '@/components/Journey'
import { Seam } from '@/components/Stage'

export default function Home() {
  return (
    <>
      <Journey>
      <Hero /><Seam />
      <Looks /><Seam tone="wood" />
      <Packs /><Seam />
      <Worlds /><Seam tone="red" />
      <Skins /><Seam />
      <Friends /><Seam tone="paper" />
      <Servers /><Seam tone="dawn" />
      <Sync />
      </Journey>
      <DownloadLantern heading="h2" />
    </>
  )
}
