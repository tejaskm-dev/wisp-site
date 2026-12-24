import { Law, lawMetadata } from '@/components/Law'

export const metadata = lawMetadata('privacy')
export default function Privacy() { return <Law id="privacy" back="storehouse" /> }
