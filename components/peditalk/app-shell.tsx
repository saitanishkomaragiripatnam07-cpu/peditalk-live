'use client'

import { useSearchParams } from 'next/navigation'
import { parseSharedSummary } from '@/lib/share-link'
import { FamilySummary } from './family-summary'

export function AppShell({ children }: { children: React.ReactNode }) {
  const params = useSearchParams()
  const summary = parseSharedSummary(new URLSearchParams(params.toString()))

  if (summary) {
    return <FamilySummary summary={summary} />
  }

  return <>{children}</>
}
