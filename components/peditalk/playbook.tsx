'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Clock,
  Pause,
  Pin,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Trash2,
} from 'lucide-react'
import { playbook, type PlaybookPhase } from '@/lib/peditalk-data'
import { SPRING } from '@/lib/motion'
import { usePlaybookChecklist } from '@/lib/playbook-store'
import { usePinnedQuestions } from '@/lib/pinned-questions'
import { useSavedPasses } from '@/lib/saved-passes'
import { useAppNav } from './navigation-context'
import { cn } from '@/lib/utils'

const TOTAL_SECONDS = 15 * 60

const quickPins = [
  'Is this normal for my age?',
  'When should we worry or come back?',
  'What can I do at home?',
  'Do I need any tests or labs?',
]

function formatClock(total: number) {
  const safe = Math.max(0, total)
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function currentPhase(elapsed: number): PlaybookPhase {
  const minutes = elapsed / 60
  return (
    playbook.find((phase) => phase.urgent === undefined && minutes >= phase.startMin && minutes < (phase.endMin ?? Infinity)) ??
    playbook[playbook.length - 1]
  )
}

export function Playbook() {
  const { checked, toggle, reset } = usePlaybookChecklist()
  const pinned = usePinnedQuestions()
  const { passes, save } = useSavedPasses()
  const { importToPass } = useAppNav()
  const [open, setOpen] = useState<string>(playbook[0].id)
  const [draft, setDraft] = useState('')

  // Live 15-minute pacer
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(false)
  const tickRef = useRef<number | null>(null)

  useEffect(() => {
    if (!running) return
    tickRef.current = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev >= TOTAL_SECONDS) {
          setRunning(false)
          return TOTAL_SECONDS
        }
        return prev + 1
      })
    }, 1000)
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current)
    }
  }, [running])

  const activePhase = useMemo(() => currentPhase(elapsed), [elapsed])
  const remaining = TOTAL_SECONDS - elapsed

  const addPin = (question: string) => {
    const clean = question.trim().replace(/\s+/g, ' ').slice(0, 160)
    if (!clean) return
    pinned.add(clean)
    // Attach to the most recent Checkup Pass if one exists in the wallet.
    const latest = passes[0]
    if (latest) {
      const existing = latest.pinnedQuestions ?? []
      if (!existing.some((q) => q.toLowerCase() === clean.toLowerCase())) {
        save({ ...latest, pinnedQuestions: [...existing, clean] })
      }
    }
    setDraft('')
  }

  const removePin = (question: string) => {
    pinned.remove(question)
    // Remove from any saved passes that carry this pin.
    for (const pass of passes) {
      if (pass.pinnedQuestions?.includes(question)) {
        save({ ...pass, pinnedQuestions: pass.pinnedQuestions.filter((q) => q !== question) })
      }
    }
  }

  const totalItems = playbook.reduce((sum, phase) => sum + phase.items.length, 0)
  const checkedCount = playbook.reduce(
    (sum, phase) => sum + phase.items.filter((item) => checked[`${phase.id}:${item}`]).length,
    0,
  )

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      {/* Visit Pacer Timer */}
      <div className="rounded-[2rem] border border-border bg-card p-5 shadow-xl shadow-foreground/5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest text-coral">
              <Timer className="size-4" aria-hidden="true" />
              Live 15-minute visit pacer
            </p>
            <h3 className="text-2xl font-extrabold tracking-tight">{formatClock(elapsed)}</h3>
            <p className="text-sm font-semibold text-muted-foreground">
              {remaining > 0 ? `${formatClock(remaining)} left` : 'Time is up — wrap up your top question'} · Now:{' '}
              <span className="text-foreground">{activePhase.title}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => setRunning((value) => !value)}
              className={cn(
                'flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold shadow-sm',
                running ? 'bg-secondary text-foreground' : 'bg-primary text-primary-foreground',
              )}
            >
              {running ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
              {running ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start visit'}
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setRunning(false)
                setElapsed(0)
              }}
              aria-label="Reset visit timer"
              className="flex size-11 items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
            </motion.button>
          </div>
        </div>

        <div className="mt-5">
          <div className="relative h-3 overflow-hidden rounded-full bg-secondary">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-primary to-coral"
              animate={{ width: `${(elapsed / TOTAL_SECONDS) * 100}%` }}
              transition={{ duration: 0.4, ease: 'linear' }}
            />
          </div>
          <div className="relative mt-2 hidden h-9 sm:block">
            {playbook
              .filter((phase) => phase.urgent === undefined)
              .map((phase) => {
                const left = (phase.startMin / 15) * 100
                const isActive = activePhase.id === phase.id
                return (
                  <button
                    key={phase.id}
                    type="button"
                    onClick={() => {
                      setElapsed(phase.startMin * 60)
                      setOpen(phase.id)
                    }}
                    className={cn(
                      'absolute -translate-x-1/2 text-center font-mono text-[9px] font-bold uppercase tracking-wider transition-colors',
                      isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                    )}
                    style={{ left: `${Math.min(96, Math.max(4, left))}%` }}
                  >
                    <span className={cn('mx-auto mb-1 block h-2 w-px', isActive ? 'bg-primary' : 'bg-border')} />
                    {phase.startMin}:00
                  </button>
                )
              })}
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-muted-foreground">
            <span>
              Checklist: {checkedCount}/{totalItems} done
            </span>
            <button type="button" onClick={reset} className="text-xs font-semibold underline-offset-2 hover:underline">
              Clear checklist
            </button>
          </div>
        </div>
      </div>

      {/* Phases */}
      <div className="flex flex-col gap-2">
        {playbook.map((phase, index) => {
          const selected = open === phase.id
          const phaseChecked = phase.items.filter((item) => checked[`${phase.id}:${item}`]).length
          const isActive = activePhase.id === phase.id
          return (
            <motion.div
              key={phase.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ ...SPRING, delay: index * 0.03 }}
              className={cn(
                'overflow-hidden rounded-3xl border bg-card',
                phase.urgent ? 'border-red-500/40' : isActive ? 'border-primary/60' : 'border-border',
              )}
            >
              <button
                type="button"
                aria-expanded={selected}
                onClick={() => setOpen(selected ? '' : phase.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <span className="flex items-center gap-3">
                  {phase.urgent ? (
                    <AlertTriangle className="size-5 shrink-0 text-red-600" aria-hidden="true" />
                  ) : (
                    <Clock className={cn('size-5 shrink-0', isActive ? 'text-primary' : 'text-muted-foreground')} aria-hidden="true" />
                  )}
                  <span className="flex flex-col">
                    <span className="text-lg font-bold leading-tight tracking-tight">{phase.title}</span>
                    <span
                      className={cn(
                        'font-mono text-[10px] font-bold uppercase tracking-wider',
                        phase.urgent ? 'text-red-700' : isActive ? 'text-primary' : 'text-muted-foreground',
                      )}
                    >
                      {phase.timeLabel}
                    </span>
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className="hidden rounded-full bg-secondary px-2.5 py-1 font-mono text-[10px] font-bold text-muted-foreground sm:inline">
                    {phaseChecked}/{phase.items.length}
                  </span>
                  <ChevronDown className={cn('size-5 shrink-0 transition-transform', selected && 'rotate-180')} aria-hidden="true" />
                </span>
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
                    <div className="flex flex-col gap-3 px-5 pb-5">
                      <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{phase.body}</p>
                      <ul className="flex flex-col gap-2">
                        {phase.items.map((item) => {
                          const id = `${phase.id}:${item}`
                          const isChecked = Boolean(checked[id])
                          return (
                            <li key={item}>
                              <button
                                type="button"
                                onClick={() => toggle(id)}
                                aria-pressed={isChecked}
                                className={cn(
                                  'flex w-full items-start gap-2.5 rounded-2xl border-2 px-3.5 py-2.5 text-left text-sm font-semibold transition-colors',
                                  isChecked
                                    ? phase.urgent
                                      ? 'border-red-500/40 bg-red-50/70'
                                      : 'border-primary bg-primary/10'
                                    : 'border-transparent bg-background hover:border-primary/30',
                                )}
                              >
                                <span
                                  className={cn(
                                    'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border-2',
                                    isChecked
                                      ? phase.urgent
                                        ? 'border-red-600 bg-red-600 text-white'
                                        : 'border-primary bg-primary text-primary-foreground'
                                      : 'border-border bg-card',
                                  )}
                                >
                                  {isChecked && <Check className="size-3" aria-hidden="true" />}
                                </span>
                                <span className={cn(isChecked && 'line-through opacity-75')}>{item}</span>
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>

      {/* Doctor Question Pinning */}
      <div className="rounded-[2rem] border border-border bg-card p-5 shadow-xl shadow-foreground/5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <p className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest text-coral">
              <Pin className="size-4" aria-hidden="true" />
              Pin doctor questions
            </p>
            <h3 className="text-xl font-extrabold tracking-tight">Save questions straight onto your Checkup Pass</h3>
            <p className="max-w-xl text-sm text-muted-foreground">
              Pinned questions appear on your Pass Card, print sheet, and SBAR script. They also attach to your latest saved pass.
            </p>
          </div>
          {pinned.questions.length > 0 && (
            <span className="rounded-full bg-primary/12 px-3 py-1 font-mono text-xs font-bold text-primary">
              {pinned.questions.length} pinned
            </span>
          )}
        </div>

        <form
          className="mt-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            addPin(draft)
          }}
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value.slice(0, 160))}
            placeholder="e.g., Could this be related to my iron levels?"
            className="h-12 flex-1 rounded-2xl border-2 border-border bg-background px-4 text-sm font-medium outline-none placeholder:text-muted-foreground/70 focus:border-primary"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="flex h-12 shrink-0 items-center gap-1.5 rounded-2xl bg-primary px-4 text-sm font-bold text-primary-foreground disabled:opacity-40"
          >
            <Plus className="size-4" aria-hidden="true" />
            Pin
          </button>
        </form>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {quickPins.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => addPin(q)}
              className="rounded-full border border-border bg-secondary/60 px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary/10"
            >
              + {q}
            </button>
          ))}
        </div>

        {pinned.questions.length > 0 ? (
          <ul className="mt-4 flex flex-col gap-2">
            {pinned.questions.map((q) => (
              <li
                key={q}
                className="flex items-center justify-between gap-3 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-2.5"
              >
                <span className="text-sm font-semibold leading-snug">“{q}”</span>
                <button
                  type="button"
                  onClick={() => removePin(q)}
                  aria-label={`Remove pinned question: ${q}`}
                  className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-coral/10 hover:text-coral"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">No pinned questions yet. Add one above or tap a starter.</p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => importToPass({ step: 3, extraQuestion: pinned.questions[0] })}
            disabled={pinned.questions.length === 0}
            className="flex h-10 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-semibold hover:bg-secondary disabled:opacity-40"
          >
            Open Checkup Pass with pins
          </button>
        </div>
      </div>
    </div>
  )
}
