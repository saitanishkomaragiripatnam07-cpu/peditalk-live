'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { playbook } from '@/lib/peditalk-data'
import { SPRING } from '@/lib/motion'
import { cn } from '@/lib/utils'

export function Playbook() {
  const [open, setOpen] = useState<string>(playbook[0].id)

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-2">
      {playbook.map((item, index) => {
        const selected = open === item.id
        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ ...SPRING, delay: index * 0.04 }}
            className="overflow-hidden rounded-3xl border border-border bg-card"
          >
            <button
              type="button"
              aria-expanded={selected}
              onClick={() => setOpen(selected ? '' : item.id)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="flex items-center gap-3">
                <span className="font-mono text-xs font-semibold text-coral">{String(index + 1).padStart(2, '0')}</span>
                <span className="text-lg font-bold tracking-tight">{item.title}</span>
              </span>
              <ChevronDown className={cn('size-5 shrink-0 transition-transform', selected && 'rotate-180')} aria-hidden="true" />
            </button>
            <AnimatePresence initial={false}>
              {selected ? (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={SPRING}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-5 text-pretty text-base leading-relaxed text-muted-foreground">{item.body}</p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.div>
        )
      })}
    </div>
  )
}
