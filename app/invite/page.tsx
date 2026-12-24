import type { Metadata } from 'next'
import { Invited } from '@/components/Invited'

const title = 'You’re invited', description = 'Someone wants to play Minecraft with you. Open this in Wisp to say yes.'
export const metadata: Metadata = { title, description, openGraph: { title: `${title} to Wisp`, description }, robots: { index: false } }
export default function InvitePage() { return <Invited /> }
