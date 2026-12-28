'use client'

import { useSearchParams } from 'next/navigation'
import { parseSharedSummary } from '@/lib/share-link'
import { FamilySummary } from './family-summary'
import { PrintProvider } from './print-provider'

export function AppShell({ children }: { children: React.ReactNode }) {
  const params = useSearchParams()
  const summary = parseSharedSummary(new URLSearchParams(params.toString()))

  return (
    <PrintProvider>
      {summary ? <FamilySummary summary={summary} /> : children}
    </PrintProvider>
  )
}
