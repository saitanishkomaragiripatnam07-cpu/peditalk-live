import type { Metadata } from 'next'
import { HandoffViewer } from '@/components/peditalk/handoff-viewer'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'PediTalk Clinic Handoff — Read-only patient summary',
  description: 'Read-only, expiring patient-supplied handoff summary for clinic staff. No account or license needed.',
  robots: { index: false, follow: false },
}

export default async function HandoffPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  return <HandoffViewer code={code} />
}
