import type { Metadata } from 'next'
import Link from 'next/link'
import { art } from '@/lib/art'
import { LEGAL, legalDocument, type Block } from '@/lib/legal'
import { Fold } from './Fold'

export const lawMetadata = (id: 'privacy' | 'terms'): Metadata => ({ title: legalDocument(id).title, description: legalDocument(id).tagline })

/** Wisp's address opens an email. */
function Words({ children }: { children: string }) {
  const at = children.indexOf(LEGAL.contact)
  if (at < 0) return <>{children}</>
  return <>{children.slice(0, at)}<a href={`mailto:${LEGAL.contact}`}>{LEGAL.contact}</a>{children.slice(at + LEGAL.contact.length)}</>
}

function Part({ block }: { block: Block }) {
  if ('text' in block) return <p><Words>{block.text}</Words></p>
  if ('list' in block) return <ul>{block.list.map((line) => <li key={line}><Words>{line}</Words></li>)}</ul>
  return (
    <table className="law-who">
      <thead><tr><th scope="col">Who</th><th scope="col">What for</th><th scope="col">When</th></tr></thead>
      <tbody>{block.who.map((one) => <tr key={one.name}><th scope="row">{one.name}</th><td>{one.why}</td><td>{one.when}</td></tr>)}</tbody>
    </table>
  )
}

/** The privacy policy or the terms: five notes hung up that say it all, then every part in full. */
export function Law({ id, back }: { id: 'privacy' | 'terms'; back: string }) {
  const doc = legalDocument(id), other = legalDocument(id === 'privacy' ? 'terms' : 'privacy')
  return (
    <section className="help law" aria-labelledby="law-h">
      <div className="help-back" aria-hidden="true"><img src={art(back)} alt="" /></div>
      <div className="law-head"><h1 id="law-h">{doc.title}</h1><p className="lead">{doc.tagline}</p></div>
      <div className="law-hung">
        <div className="law-beam" aria-hidden="true" style={{ backgroundImage: `url(${art('beam')})` }} />
        <ul className="law-notes">
          {doc.short.map((note, i) => (
            <li key={note.title} style={{ '--drop': [1, 0, 2, 0, 1][i] } as React.CSSProperties}>
              <div className="law-note"><img src={art(`note-${note.ghost}`)} alt="" aria-hidden="true" /><h2>{note.title}</h2><p>{note.text}</p></div>
            </li>
          ))}
        </ul>
      </div>
      <div className="help-list">
        <h2 className="law-full">Every part in full</h2>
        {doc.sections.map((s, i) => <Fold key={s.id} title={s.title} open={i === 0}><div className="law-part">{s.blocks.map((b, n) => <Part key={n} block={b} />)}</div></Fold>)}
        <p className="law-end">Last changed {LEGAL.updated}. See also the <Link href={`/${other.id}/`}>{other.title.toLowerCase()}</Link>.</p>
      </div>
    </section>
  )
}
