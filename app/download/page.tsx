import type { Metadata } from 'next'
import { AllFiles } from '@/components/AllFiles'
import { DownloadLantern } from '@/components/DownloadLantern'

export const metadata: Metadata = { title: 'Get Wisp', description: 'Download Wisp for Mac, Windows, Linux or Android. Free.' }
export default function Download() {
  return <><DownloadLantern heading="h1" /><AllFiles /></>
}
