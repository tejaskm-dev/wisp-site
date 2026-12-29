import type { Metadata } from 'next'
import Link from 'next/link'
import { Fold } from '@/components/Fold'
import { art } from '@/lib/art'

export const metadata: Metadata = { title: 'Help', description: 'Short answers about Wisp.' }
const ASK: [string, React.ReactNode][] = [
  ['Is Wisp free?', 'Yes. There is nothing to buy.'],
  ['Can I play right now?', 'Yes. Get Wisp, sign in with Microsoft and press Play.'],
  ['Will I need to own Minecraft?', 'Yes. Wisp is a launcher for Minecraft: Java Edition, and you sign in with the Microsoft account that owns it. Game Pass counts too.'],
  ['Why does my computer warn me about it?', <>The installers are not signed yet, so your computer checks with you the first time. The <Link href="/download/">download page</Link> shows the exact step after you press Download.</>],
  ['Which computers does it run on?', 'Mac (Apple chips and Intel), Windows and Linux.'],
  ['Is there a phone app?', <>For Android, yes. Link it to Wisp on your computer to run your servers and talk to friends from anywhere. If you only play Bedrock, friends and chats work with just the phone. Get it on the <Link href="/download/#android">download page</Link>. There is no iPhone app yet.</>],
  ['What does Wisp know about me?', <>Very little. There is no Wisp account, there are no ads, and nothing is counted. The <Link href="/privacy/">privacy policy</Link> says it all, with everyone Wisp talks to by name.</>],
  ['Is it made by Mojang or Microsoft?', 'No. Wisp is made by its own developers, who answer for it.'],
  ['Something is broken. Who do I tell?', <>Write to <a href="mailto:wisplaunchercontact@gmail.com">wisplaunchercontact@gmail.com</a>. Say which computer you have and what you were doing.</>],
]
export default function Help() {
  return (
    <section className="help" aria-labelledby="help-h">
      <div className="help-back" aria-hidden="true"><img src={art('hill')} alt="" /></div>
      <div className="help-head"><h1 id="help-h">Ask the lantern</h1><img src={art('ghost-look-front')} alt="" aria-hidden="true" /></div>
      <div className="help-list">{ASK.map(([q, a], i) => <Fold key={q} title={q} open={i === 1}><p>{a}</p></Fold>)}</div>
    </section>
  )
}
