import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/figtree'
import '@fontsource/jersey-10'
import './globals.css'
import './scenes.css'
import { Shell } from '@/components/Shell'
import { Loader, SKIP_LOADER } from '@/components/Loader'

export const metadata: Metadata = {
  title: { default: 'Wisp, a free launcher for Minecraft: Java Edition', template: '%s | Wisp' },
  description: 'Packs, worlds, skins, friends and servers in one free launcher for Mac, Windows and Linux.',
}
export const viewport: Viewport = { themeColor: '#17110e', width: 'device-width', initialScale: 1 }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: SKIP_LOADER }} /><noscript><style>{`.loader{display:none}`}</style></noscript></head>
      <body>
        <a className="skip" href="#main">Skip to the page</a>
        <Shell>{children}</Shell>
        <Loader />
      </body>
    </html>
  )
}
