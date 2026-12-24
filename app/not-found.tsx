import type { Metadata } from 'next'
import { Lost } from '@/components/Lost'

export const metadata: Metadata = { title: 'Page not found', description: 'This path goes nowhere.' }
export default function NotFound() { return <Lost /> }
