'use client'

import { useDeferredValue, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Search, X } from 'lucide-react'
import { decoderTerms } from '@/lib/peditalk-data'
import { cn } from '@/lib/utils'

const spring = { type: 'spring', stiffness: 420, damping: 34 } as const
const quick = ['Otitis Media', 'Febrile', 'Growth Percentile', 'Vital Signs', 'Strep', 'Ferritin']

export function Decoder() {
  const [query, setQuery] = useState('')
  const [openTerm, setOpenTerm] = useState<string | null>('Growth Percentile')
  const deferred = useDeferredValue(query.trim().toLowerCase())

  const results = deferred
    ? decoderTerms.filter(
        (t) =>
          t.term.toLowerCase().includes(deferred) ||
          t.aka?.toLowerCase().includes(deferred) ||
          t.meaning.toLowerCase().includes(deferred),
      )
    : decoderTerms.filter((t) => t.term === openTerm)

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <label className="group relative flex items-center">
        <span className="sr-only">Search a medical term</span>
        <Search className="pointer-events-none absolute left-5 size-5 text-muted-foreground" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type a word from your visit — like “strep”"
          className="h-16 w-full rounded-full border-2 border-border bg-card pl-14 pr-14 text-base font-medium shadow-lg shadow-foreground/5 outline-none transition-colors placeholder:text-muted-foreground focus:border-primary sm:text-lg"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-4 flex size-8 items-center justify-center rounded-full bg-secondary text-secondary-foreground"
            aria-label="Clear search"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </label>

      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Popular terms">
        {quick.map((term) => {
          const active = !deferred && openTerm === term
          return (
            <motion.button
              key={term}
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                setQuery('')
                setOpenTerm(term)
              }}
              aria-pressed={active}
              className={cn(
                'rounded-full border px-4 py-2 text-sm font-semibold transition-colors',
                active
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-card text-foreground hover:border-foreground/40',
              )}
            >
              {term}
            </motion.button>
          )
        })}
      </div>

      <div aria-live="polite" className="flex flex-col gap-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {results.length > 0 ? (
            results.slice(0, 4).map((t) => (
              <motion.article
                key={t.term}
                layout
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={spring}
                className="flex flex-col gap-2 rounded-3xl border border-border bg-card p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="text-xl font-bold tracking-tight">{t.term}</h3>
                  {t.aka && <span className="text-sm font-semibold text-primary">{t.aka}</span>}
                </div>
                <p className="text-pretty text-base leading-relaxed text-muted-foreground">{t.meaning}</p>
              </motion.article>
            ))
          ) : (
            <motion.p
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-3xl bg-secondary px-5 py-6 text-center text-base text-secondary-foreground"
            >
              {"No match yet — write it on your pass and ask your doctor to explain it."}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
