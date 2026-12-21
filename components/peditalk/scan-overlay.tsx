'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check } from 'lucide-react'
import type { VisitBrief } from '@/lib/symptom-match'
import { LogoMark } from './logo'

const STEP_MS = 520

export function ScanOverlay({ brief, onDone }: { brief: VisitBrief | null; onDone: () => void }) {
  const reduce = useReducedMotion()
  const [tick, setTick] = useState(0)

  const lines = brief
    ? [
        `Reading “${brief.label}”`,
        `Body area → ${brief.topic.label}`,
        brief.durationLabel ? `Timeline → ${brief.durationLabel}` : 'Timeline → you’ll pick it next',
        'Drafting questions for your pediatrician',
      ]
    : []

  useEffect(() => {
    if (!brief) return
    setTick(0)
    const step = reduce ? 120 : STEP_MS
    const timers = lines.map((_, i) => window.setTimeout(() => setTick(i + 1), step * (i + 1)))
    timers.push(window.setTimeout(onDone, step * (lines.length + 1.4)))
    return () => timers.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brief?.nonce])

  return (
    <AnimatePresence>
      {brief && (
        <motion.div
          key={brief.nonce}
          role="status"
          aria-live="polite"
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(100% 0 0 0)' }}
          transition={{ duration: reduce ? 0 : 0.55, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] flex flex-col bg-foreground text-background"
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(var(--background)_1px,transparent_1px),linear-gradient(90deg,var(--background)_1px,transparent_1px)] [background-size:48px_48px]"
            aria-hidden="true"
          />
          {!reduce && (
            <motion.div
              className="pointer-events-none absolute inset-x-0 h-40 bg-gradient-to-b from-transparent via-primary/25 to-transparent"
              initial={{ top: '-20%' }}
              animate={{ top: '110%' }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
              aria-hidden="true"
            />
          )}

          <div className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6 font-mono text-xs uppercase tracking-[0.2em] text-background/60">
            <span className="flex items-center gap-3">
              <LogoMark className="size-7" />
              PediTalk intake
            </span>
            <span>{`Ref ${String(brief.nonce).padStart(4, '0')}`}</span>
          </div>

          <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-10 px-5">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, type: 'spring', stiffness: 140, damping: 20 }}
              className="text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-6xl"
            >
              {'“'}
              {brief.raw}
              {'”'}
            </motion.p>

            <ul className="flex flex-col gap-3 font-mono text-sm sm:text-base">
              {lines.map((line, i) => {
                const done = tick > i
                const active = tick === i
                return (
                  <motion.li
                    key={line}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: done || active ? 1 : 0.25, x: 0 }}
                    transition={{ delay: 0.35 + i * 0.06 }}
                    className="flex items-center gap-3"
                  >
                    <span className="flex size-5 items-center justify-center rounded-full border border-background/30">
                      {done ? (
                        <Check className="size-3 text-primary" aria-hidden="true" />
                      ) : active ? (
                        <motion.span
                          className="size-1.5 rounded-full bg-coral"
                          animate={{ opacity: [1, 0.2, 1] }}
                          transition={{ duration: 0.8, repeat: Infinity }}
                        />
                      ) : null}
                    </span>
                    {line}
                  </motion.li>
                )
              })}
            </ul>

            <div className="h-px w-full overflow-hidden bg-background/15">
              <motion.div
                className="h-full bg-primary"
                initial={{ width: '0%' }}
                animate={{ width: `${(tick / lines.length) * 100}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              />
            </div>
          </div>

          <p className="relative mx-auto w-full max-w-6xl px-5 py-6 font-mono text-[11px] uppercase tracking-[0.2em] text-background/50">
            Processed in your browser · nothing is sent or stored
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
