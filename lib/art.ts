const base = process.env.NEXT_PUBLIC_BASE || ''
export const art = (name: string) => `${base}/art/${name}.webp`
/** Full-screen pictures come in two sizes. */
export const artSet = (name: string) => `${art(name + '-s')} 1200w, ${art(name)} 2400w`
