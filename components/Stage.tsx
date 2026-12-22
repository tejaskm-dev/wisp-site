import { art, artSet } from '@/lib/art'

/** A 1600 x 900 picture that always covers its box. Pieces are placed on it with those numbers. */
export function Stage({ bg, focus = 50, children, className = '' }: { bg?: string; focus?: number; children?: React.ReactNode; className?: string }) {
  return (
    <div className={`stage-box ${className}`} aria-hidden="true">
      <div className="stage" style={{ '--focus': focus } as React.CSSProperties}>
        {bg && <div className="stage-bg"><img data-plate="" data-solid="" src={art(bg)} srcSet={artSet(bg)} sizes="max(100vw, 178vh)" alt="" loading="lazy" decoding="async" /></div>}
        {children}
      </div>
    </div>
  )
}

/** One cut-out: x is its middle, y its foot, w its width. */
export function Piece({ src, x, y, w, className = '', children, style, ...rest }: { src?: string; x: number; y: number; w: number; className?: string; children?: React.ReactNode; style?: React.CSSProperties } & Omit<React.HTMLAttributes<HTMLDivElement>, 'style'>) {
  return (
    <div className={`piece ${className}`} style={{ left: `${(x - w / 2) / 16}%`, bottom: `${(900 - y) / 9}%`, width: `${w / 16}%`, ...style }} {...rest}>
      {src && <img src={art(src)} alt="" loading="lazy" decoding="async" />}{children}
    </div>
  )
}

/** A row of clouds with no ends: the painting and its mirror, meeting in the middle of the screen, so sliding it never shows an edge. */
export function Strip({ src, tone, wait, first, className = '', ...rest }: { src: string; tone?: string; wait?: boolean; first?: boolean; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  // Tinted copies are made by scripts/art.py. `wait` leaves fetching to whoever shows it.
  const url = art(tone ? `${src}-${tone}` : src)
  return <div className={`strip ${className}`} {...rest}>{[0, 1].map((i) => <img key={i} data-plate="" {...(wait ? { 'data-src': url } : { src: url })} alt="" decoding="async" loading={first ? undefined : 'lazy'} />)}</div>
}

/** Clouds that belong to two sections at once, so no section ends on a straight line. */
export function Seam({ tone = 'night' }: { tone?: 'night' | 'wood' | 'red' | 'paper' | 'dawn' }) {
  return (
    <div className={`seam tone-${tone}`} aria-hidden="true">
      <Strip src="clouds-medium" tone="back" className="seam-back" data-drift="-1" />
      <Strip src="clouds-big" tone={tone} className="seam-front" data-drift="1" />
    </div>
  )
}

export function Petals({ count = 14 }: { count?: number }) {
  return (
    <div className="petals" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37 + 11) % 100}%`, '--t': `${9 + (i * 5) % 8}s`, '--d': `${-(i * 2.7) % 15}s`, '--s': 0.6 + ((i * 3) % 5) * 0.18, '--sway': `${(i % 2 ? 1 : -1) * (6 + (i * 7) % 12)}vw` } as React.CSSProperties}>
          <img src={art(`petal${(i % 5) + 1}`)} alt="" />
        </i>
      ))}
    </div>
  )
}
