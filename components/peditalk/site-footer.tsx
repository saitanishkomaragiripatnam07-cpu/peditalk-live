'use client'

import { Info } from 'lucide-react'
import { FounderAdmin } from './founder-admin'
import { Logo } from './logo'

export function SiteFooter() {
  return (
    <footer className="border-t border-border px-5 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col items-center gap-3 md:items-start">
          <Logo />
          <FounderAdmin />
        </div>
        <p className="flex max-w-xl items-start gap-2 text-pretty text-sm leading-relaxed text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-foreground">Educational and organizational tool only.</strong> PediTalk
            does not provide medical advice, diagnosis, or treatment. Always talk with your pediatrician, and in an
            emergency call 911.
          </span>
        </p>
        <p className="font-mono text-xs text-muted-foreground">{'© 2026 PediTalk'}</p>
      </div>
    </footer>
  )
}
