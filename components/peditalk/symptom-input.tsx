'use client'

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight, CornerDownLeft } from 'lucide-react'
import { symptomExamples } from '@/lib/symptom-match'
import { useSymptom } from './symptom-context'
import { cn } from '@/lib/utils'

function useTypewriter(phrases: string[], paused: boolean) {
  const reduce = useReducedMotion()
  const [text, setText] = useState('')
  const state = useRef({ phrase: 0, char: 0, deleting: false })

  useEffect(() => {
    if (paused) return
    if (reduce) {
      setText(phrases[0])
      return
    }
    let timer: number
    const loop = () => {
      const s = state.current
      const full = phrases[s.phrase]
      if (!s.deleting) {
        s.char += 1
        setText(full.slice(0, s.char))
        if (s.char >= full.length) {
          s.deleting = true
          timer = window.setTimeout(loop, 1700)
          return
        }
        timer = window.setTimeout(loop, 42 + Math.random() * 60)
      } else {
        s.char -= 2
        setText(full.slice(0, Math.max(0, s.char)))
        if (s.char <= 0) {
          s.deleting = false
          s.char = 0
          s.phrase = (s.phrase + 1) % phrases.length
          timer = window.setTimeout(loop, 350)
          return
        }
        timer = window.setTimeout(loop, 18)
      }
    }
    timer = window.setTimeout(loop, 600)
    return () => clearTimeout(timer)
  }, [phrases, paused, reduce])

  return text
}

export function SymptomInput({
  variant = 'hero',
  className,
}: {
  variant?: 'hero' | 'compact'
  className?: string
}) {
  const { submit } = useSymptom()
  const [value, setValue] = useState('')
  const [focused, setFocused] = useState(false)
  const typed = useTypewriter(symptomExamples, focused || value.length > 0)
  const hero = variant === 'hero'

  const onSubmit = (e?: FormEvent) => {
    e?.preventDefault()
    if (!value.trim()) return
    submit(value)
    setValue('')
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      if (e.nativeEvent.isComposing || e.keyCode === 229) return
      e.preventDefault()
      onSubmit()
    }
  }

  return (
    <form onSubmit={onSubmit} className={cn('flex w-full flex-col gap-3', className)}>
      <motion.label
        animate={{ boxShadow: focused ? '0 0 0 4px color-mix(in oklab, var(--primary) 18%, transparent)' : '0 0 0 0px transparent' }}
        className={cn(
          'relative flex flex-col overflow-hidden border bg-card transition-colors',
          hero ? 'rounded-2xl' : 'rounded-xl',
          focused ? 'border-primary' : 'border-foreground/15',
        )}
      >
        <span className="flex items-center justify-between border-b border-border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-coral opacity-70" />
              <span className="relative inline-flex size-1.5 rounded-full bg-coral" />
            </span>
            In your own words
          </span>
          <span className="hidden sm:inline">{`${value.length}/160`}</span>
        </span>
        <span className="relative">
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value.slice(0, 160))}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={onKeyDown}
            rows={hero ? 2 : 1}
            aria-label="Type your symptoms here"
            className={cn(
              'peer w-full resize-none bg-transparent px-4 pt-3 font-medium text-foreground outline-none',
              hero ? 'min-h-24 pb-16 text-xl leading-snug sm:text-2xl' : 'min-h-14 pb-12 text-base',
            )}
          />
          {!value && (
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute left-4 top-3 font-medium text-muted-foreground/70',
                hero ? 'text-xl leading-snug sm:text-2xl' : 'text-base',
              )}
            >
              {focused ? 'Type your symptoms here…' : typed}
              {!focused && (
                <motion.span
                  className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.15em] bg-primary"
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.9, repeat: Infinity }}
                />
              )}
            </span>
          )}
          <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3">
            <span className="hidden items-center gap-1.5 font-mono text-[11px] text-muted-foreground sm:flex">
              <CornerDownLeft className="size-3.5" aria-hidden="true" />
              Enter to build my visit
            </span>
            <motion.button
              type="submit"
              disabled={!value.trim()}
              whileTap={{ scale: 0.95 }}
              className="ml-auto flex h-10 items-center gap-2 rounded-lg bg-foreground px-4 text-sm font-semibold text-background transition-opacity disabled:opacity-30"
            >
              Build my visit
              <ArrowRight className="size-4" aria-hidden="true" />
            </motion.button>
          </span>
        </span>
      </motion.label>

      {hero && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Example symptoms">
          {symptomExamples.slice(0, 3).map((ex) => (
            <motion.button
              key={ex}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => submit(ex)}
              className="rounded-md border border-border bg-card px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            >
              {ex}
            </motion.button>
          ))}
        </div>
      )}
    </form>
  )
}
