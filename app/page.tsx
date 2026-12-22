import { Suspense } from 'react'
import { AppShell } from '@/components/peditalk/app-shell'
import { PediTalkWorkspace } from '@/components/peditalk/workspace'

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <AppShell>
        <PediTalkWorkspace />
      </AppShell>
    </Suspense>
  )
}
