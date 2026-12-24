/** What an invite link is for. Its code comes after the "#", so it never reaches this website. */
export type Invite = { code: string; to: 'friend' | 'server' }

const CODE = /^#\/?((?:WISP-)?[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4})\/?$/i

export function readInvite(hash: string): Invite | null {
  const code = CODE.exec(hash.trim())?.[1].toUpperCase()
  return code ? { code, to: code.startsWith('WISP-') ? 'server' : 'friend' } : null
}

/** Hands the invite to Wisp on this computer or phone. */
export const openInWisp = (invite: Invite) => `wisp://invite/${invite.code}`
