'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Copy, Download, Printer, Trash2, WalletCards } from 'lucide-react'
import { useSavedPasses } from '@/lib/saved-passes'
import { downloadPassPng, passToText } from '@/lib/pass-export'
import { PassCard } from './pass-card'
import { usePrintPass } from './print-provider'

const spring = { type: 'spring', stiffness: 380, damping: 30 } as const

export function SavedPasses() {
  const { passes, remove } = useSavedPasses()
  const { printPass } = usePrintPass()
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      window.setTimeout(() => setCopiedId(null), 1600)
    } catch {
      setCopiedId(null)
    }
  }

  if (passes.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-[2rem] border-2 border-dashed border-border px-6 py-12 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <WalletCards className="size-7" aria-hidden="true" />
        </span>
        <p className="text-lg font-bold">No passes yet</p>
        <p className="text-pretty text-base text-muted-foreground">
          Build a Checkup Pass above and it saves automatically right here in your browser.
        </p>
        <a href="#pass" className="flex h-12 items-center rounded-full bg-foreground px-6 font-semibold text-background">
          Make my first pass
        </a>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
      <p className="text-center text-sm text-muted-foreground">
        {`${passes.length} saved on this device · stored only in your browser`}
      </p>
      <ul className="flex flex-wrap justify-center gap-6">
        <AnimatePresence initial={false}>
          {passes.map((p, i) => (
            <motion.li
              key={p.passId}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ ...spring, delay: Math.min(i, 6) * 0.03 }}
              className="flex w-full max-w-sm flex-col items-center gap-3"
            >
              <PassCard data={p} />
              <div className="flex w-full max-w-sm items-center gap-2">
                <button
                  type="button"
                  onClick={() => printPass(p)}
                  className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-primary text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-95"
                >
                  <Printer className="size-3.5" aria-hidden="true" />
                  Print
                </button>
                <button
                  type="button"
                  onClick={() => downloadPassPng(p)}
                  className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-card text-xs font-semibold ring-1 ring-border hover:bg-secondary"
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  Image
                </button>
                <button
                  type="button"
                  onClick={() => copy(p.passId, passToText(p))}
                  className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-card text-xs font-semibold ring-1 ring-border hover:bg-secondary"
                >
                  {copiedId === p.passId ? (
                    <Check className="size-3.5 text-primary" aria-hidden="true" />
                  ) : (
                    <Copy className="size-3.5" aria-hidden="true" />
                  )}
                  <span aria-live="polite">{copiedId === p.passId ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => remove(p.passId)}
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card text-coral ring-1 ring-border hover:bg-coral/10"
                  aria-label={`Delete pass ${p.passId}`}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  )
}
