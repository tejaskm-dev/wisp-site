import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import './scenes.css'
import { Shell } from '@/components/Shell'
import { Loader, SKIP_LOADER } from '@/components/Loader'

// Fetched with the page itself, so words never change shape after they are drawn.
const figtree = localFont({ src: '../node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2', weight: '300 900', variable: '--figtree', display: 'swap' })
const jersey = localFont({ src: '../node_modules/@fontsource/jersey-10/files/jersey-10-latin-400-normal.woff2', weight: '400', variable: '--jersey', display: 'swap', adjustFontFallback: false })

export const metadata: Metadata = {
  title: { default: 'Wisp, a free launcher for Minecraft: Java Edition', template: '%s | Wisp' },
  description: 'Packs, worlds, skins, friends and servers in one free launcher for Mac, Windows and Linux, with an app for Android.',
}
export const viewport: Viewport = { themeColor: '#17110e', width: 'device-width', initialScale: 1 }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} ${jersey.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: SKIP_LOADER }} /><noscript><style>{`.loader{display:none}`}</style></noscript></head>
      <body>
        <a className="skip" href="#main">Skip to the page</a>
        <Shell>{children}</Shell>
        <Loader />
      </body>
    </html>
  )
}
