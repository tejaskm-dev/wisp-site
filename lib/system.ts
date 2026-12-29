export type System = 'mac' | 'windows' | 'linux' | 'android' | 'iphone' | 'unknown'
export type Found = { system: System; arm: boolean }
type Hints = { platform?: string; mobile?: boolean; getHighEntropyValues?: (h: string[]) => Promise<{ architecture?: string }> }

export function readSystem(ua: string, touchPoints = 0): System {
  if (/Android/i.test(ua)) return 'android'
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iphone'
  // iPads introduce themselves as Macs, but no Mac has a touch screen.
  if (/Macintosh|Mac OS X/i.test(ua)) return touchPoints > 1 ? 'iphone' : 'mac'
  if (/Windows/i.test(ua)) return 'windows'
  if (/CrOS/i.test(ua)) return 'unknown'
  if (/Linux|X11/i.test(ua)) return 'linux'
  return 'unknown'
}

export async function findSystem(): Promise<Found> {
  const system = readSystem(navigator.userAgent, navigator.maxTouchPoints)
  const hints = (navigator as Navigator & { userAgentData?: Hints }).userAgentData
  let arm = /aarch64|arm64/i.test(navigator.userAgent)
  try {
    const more = await hints?.getHighEntropyValues?.(['architecture'])
    if (more?.architecture) arm = more.architecture === 'arm'
  } catch { /* The usual kind is a fine guess. */ }
  return { system, arm }
}
