import type { Metadata } from 'next'
import { LooksPage } from '@/components/LooksPage'
import { Friends, Packs, Servers, Skins, Sync, Worlds } from '@/components/Sections'
import { Trail } from '@/components/Trail'
import { PLACES, place, type Id } from '@/lib/places'

type Props = { params: Promise<{ place: string }> }
export const dynamicParams = false
export const generateStaticParams = () => PLACES.map((p) => ({ place: p.id }))
export async function generateMetadata({ params }: Props): Promise<Metadata> { const p = place((await params).place); return { title: p.name, description: `${p.title}. ${p.text}` } }
const HERO = { packs: Packs, worlds: Worlds, skins: Skins, friends: Friends, servers: Servers, sync: Sync }

export default async function PlacePage({ params }: Props) {
  const id = (await params).place as Id
  if (id === 'looks') return <><LooksPage /><Trail id="looks" /></>
  const Hero = HERO[id]
  return <><div className="place-hero"><Hero lead /></div><Trail id={id} /></>
}
