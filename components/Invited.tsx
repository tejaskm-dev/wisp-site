'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { art } from '@/lib/art'
import { openInWisp, readInvite, type Invite } from '@/lib/invite'

const WORDS = {
  friend: { bg: 'clearing', who: 'wave-hat', title: 'Someone wants to be friends', lead: 'Add them in Wisp, and you can chat and join each other’s Minecraft servers.', label: 'Their friend code', by: 'In Wisp, open Friends, press Add a friend and paste the code.' },
  server: { bg: 'garden', who: 'host-wave', title: 'Come and play on a server', lead: 'Wisp shows you which server it is, and sets up the same mods when you join.', label: 'The server’s code', by: 'In Wisp, open Servers, press Join with a code and paste it.' },
}

/** The page an invite link opens: it says what it's for, and hands it to Wisp. */
export function Invited() {
  const [invite, setInvite] = useState<Invite | null | undefined>()
  const [said, setSaid] = useState('')
  const [tried, setTried] = useState(false)
  useEffect(() => {
    const read = () => { setInvite(readInvite(location.hash)); setSaid(''); setTried(false) }
    read(); addEventListener('hashchange', read); return () => removeEventListener('hashchange', read)
  }, [])
  const words = WORDS[invite?.to ?? 'friend']
  const copy = async () => {
    try { await navigator.clipboard.writeText(invite!.code); setSaid('Code copied.') } catch { setSaid('Select the code above to copy it.') }
  }
  return (
    <section className="help invite" aria-labelledby="invite-h">
      <div className="help-back" aria-hidden="true"><img src={art(words.bg)} alt="" /></div>
      <div className="invite-hung" data-ready={invite !== undefined || undefined}>
        <div className="invite-plaque">
          <img className="invite-wood" src={art('plaque')} alt="" aria-hidden="true" />
          <h1 id="invite-h">{invite === null ? 'This link is cut short' : words.title}</h1>
        </div>
      </div>
      <div className="invite-paper">
        <img className="invite-who" src={art(invite === null ? 'ghost-look-front' : words.who)} alt="" aria-hidden="true" />
        {invite === null ? <>
          <p className="lead">Part of the code is missing. Ask your friend to send the link again.</p>
          <Link className="px-button red" href="/">See what Wisp is</Link>
        </> : <>
          <p className="lead">{words.lead}</p>
          {invite && <>
            <a className="px-button big" href={openInWisp(invite)} onClick={() => setTried(true)}>Open in Wisp</a>
            <dl className="invite-code"><dt>{words.label}</dt><dd>{invite.code}</dd></dl>
            <button className="px-button quiet small" onClick={copy}>Copy the code</button>
            <p className="invite-said" role="status">{said}</p>
            <p className="invite-more" data-now={tried || undefined}><b>Nothing opened?</b> {words.by}</p>
            <p className="invite-more"><b>No Wisp yet?</b> It’s free for Mac, Windows, Linux and Android. <Link href="/download/">Get Wisp</Link>, then open this link again.</p>
          </>}
        </>}
      </div>
    </section>
  )
}
