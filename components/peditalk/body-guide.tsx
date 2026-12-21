'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { MessageCircleQuestion, Sparkles, Stethoscope, X } from 'lucide-react'
import { guideTopics } from '@/lib/peditalk-data'
import { cn } from '@/lib/utils'

const spring = { type: 'spring', stiffness: 400, damping: 34 } as const

export function BodyGuide() {
  const [activeId, setActiveId] = useState<string | null>(null)
  const active = guideTopics.find((t) => t.id === activeId)

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="group" aria-label="Pediatric guide topics">
        {guideTopics.map((topic) => {
          const Icon = topic.icon
          const selected = topic.id === activeId
          return (
            <motion.button
              key={topic.id}
              type="button"
              onClick={() => setActiveId(selected ? null : topic.id)}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.92 }}
              transition={spring}
              aria-pressed={selected}
              aria-controls="guide-detail"
              className={cn(
                'relative flex aspect-square flex-col items-center justify-center gap-2 rounded-3xl border-2 p-3 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                selected ? 'border-transparent text-primary-foreground' : 'border-border bg-card text-foreground',
              )}
            >
              {selected && (
                <motion.span
                  layoutId="guide-active"
                  transition={spring}
                  className="absolute inset-0 rounded-[1.35rem] bg-primary"
                  aria-hidden="true"
                />
              )}
              <motion.span
                animate={{ rotate: selected ? [0, -12, 10, 0] : 0, scale: selected ? 1.1 : 1 }}
                transition={{ duration: 0.5 }}
                className={cn(
                  'relative flex size-12 items-center justify-center rounded-2xl',
                  selected ? 'bg-primary-foreground/20' : 'bg-coral/15 text-coral',
                )}
              >
                <Icon className="size-6" aria-hidden="true" />
              </motion.span>
              <span className="relative text-sm font-bold leading-tight sm:text-base">{topic.label}</span>
            </motion.button>
          )
        })}
      </div>

      <motion.div layout transition={spring} id="guide-detail" aria-live="polite" className="overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          {active ? (
            <motion.article
              key={active.id}
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.97 }}
              transition={spring}
              className="flex flex-col gap-5 rounded-[2rem] border border-border bg-card p-6 shadow-xl shadow-foreground/5 sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-semibold text-primary">{active.short}</p>
                  <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">{active.label}</h3>
                </div>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => setActiveId(null)}
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground"
                  aria-label="Close topic"
                >
                  <X className="size-4" aria-hidden="true" />
                </motion.button>
              </div>

              <div className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Stethoscope className="size-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1">
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">What the doctor checks</p>
                  <p className="text-pretty text-base leading-relaxed sm:text-lg">{active.checks}</p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  <MessageCircleQuestion className="size-4 text-primary" aria-hidden="true" />
                  2 smart questions to ask
                </p>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {active.ask.map((q, i) => (
                    <motion.li
                      key={q}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ ...spring, delay: 0.08 + i * 0.06 }}
                      className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-pretty text-base font-semibold leading-snug"
                    >
                      {`“${q}”`}
                    </motion.li>
                  ))}
                </ul>
              </div>

              <motion.div
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ ...spring, delay: 0.2 }}
                className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-coral/10 p-4"
              >
                <div className="flex items-start gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-coral text-coral-foreground">
                    <Sparkles className="size-5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-1">
                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Fun body fact</p>
                    <p className="text-pretty text-base font-semibold leading-relaxed">{active.fact}</p>
                  </div>
                </div>
                <a
                  href="#pass"
                  className="inline-flex h-10 items-center rounded-full bg-foreground px-4 text-xs font-semibold text-background transition-transform hover:-translate-y-0.5"
                >
                  Add to Checkup Pass
                </a>
              </motion.div>
            </motion.article>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-2 text-center text-sm text-muted-foreground"
            >
              Tap any area to see what your pediatrician looks for.
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
