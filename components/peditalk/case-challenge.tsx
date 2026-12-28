'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Activity, Check, Flame, HeartPulse, Lightbulb, RotateCcw, Stethoscope, X } from 'lucide-react'
import { Tilt } from './tilt'
import { caseCards, quizCategories, type CaseCard, type QuizCategory } from '@/lib/peditalk-data'
import { SPRING } from '@/lib/motion'
import { useQuiz } from '@/lib/progress'
import { cn } from '@/lib/utils'

type Filter = 'All Cases' | QuizCategory

type AnswerRecord = {
  cardId: string
  category: QuizCategory
  correct: boolean
  picked: string
}

function categoryIcon(category: QuizCategory) {
  if (category === 'Sports Medicine') return Activity
  if (category === 'Urgent vs. Routine Triage') return HeartPulse
  if (category === 'Dosing Safety') return Stethoscope
  return Lightbulb
}

export function CaseChallenge() {
  const quiz = useQuiz()
  const [filter, setFilter] = useState<Filter>('All Cases')
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [answers, setAnswers] = useState<AnswerRecord[]>([])

  const cases: CaseCard[] = filter === 'All Cases' ? caseCards : caseCards.filter((c) => c.category === filter)
  const card = cases[index]
  const done = index >= cases.length
  const roundCorrect = answers.filter((a) => a.correct).length

  const resetRound = (nextFilter: Filter = filter) => {
    setFilter(nextFilter)
    setIndex(0)
    setPicked(null)
    setAnswers([])
  }

  const pick = (id: string, correct: boolean) => {
    if (picked) return
    setPicked(id)
    setAnswers((prev) => [...prev, { cardId: card.id, category: card.category, correct, picked: id }])
    quiz.record(correct)
  }

  const breakdown = quizCategories
    .map((category) => {
      const rows = answers.filter((a) => a.category === category)
      return { category, total: rows.length, correct: rows.filter((a) => a.correct).length }
    })
    .filter((row) => row.total > 0)

  return (
    <Tilt max={2} className="mx-auto w-full max-w-3xl">
      <div className="overflow-hidden rounded-[2rem] border border-border bg-card p-5 shadow-xl shadow-foreground/5 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Quiz categories">
            {(['All Cases', ...quizCategories] as Filter[]).map((item) => {
              const selected = filter === item
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => resetRound(item)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-bold transition-colors',
                    selected
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground',
                  )}
                >
                  {item === 'All Cases' ? 'All Cases' : item.replace('Urgent vs. Routine Triage', 'Triage')}
                </button>
              )
            })}
          </div>
          <p className="flex items-center gap-3 text-sm font-bold">
            <span className="flex items-center gap-1 text-coral">
              <Flame className="size-4" aria-hidden="true" />
              {quiz.liveStreak}
            </span>
            <span className="font-mono text-primary">{quiz.xp} XP</span>
          </p>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {done ? (
            <motion.div
              key={`done-${filter}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={SPRING}
              className="flex flex-col gap-5 py-4"
            >
              <div className="flex flex-col items-center gap-2 text-center">
                <p className="font-mono text-xs font-semibold uppercase tracking-widest text-coral">Round scorecard</p>
                <h3 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
                  {roundCorrect}/{cases.length} sharp
                </h3>
                <p className="max-w-sm text-pretty text-base text-muted-foreground">
                  {Math.round((roundCorrect / Math.max(1, cases.length)) * 100)}% · Best streak {quiz.bestStreak} ·{' '}
                  {quiz.xp} XP total · {quiz.answered} cases answered on this device.
                </p>
              </div>

              <div className="flex flex-col gap-2 rounded-3xl border border-border bg-background p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">By category</p>
                {breakdown.map((row) => {
                  const Icon = categoryIcon(row.category)
                  const pct = Math.round((row.correct / row.total) * 100)
                  return (
                    <div key={row.category} className="flex items-center gap-3">
                      <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                      <span className="w-36 shrink-0 text-sm font-bold leading-tight sm:w-48">{row.category}</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={SPRING}
                          className={cn('h-full rounded-full', pct >= 60 ? 'bg-primary' : 'bg-coral')}
                        />
                      </div>
                      <span className="w-10 shrink-0 text-right font-mono text-xs font-bold">
                        {row.correct}/{row.total}
                      </span>
                    </div>
                  )
                })}
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => resetRound()}
                  className="flex h-12 items-center gap-2 rounded-full bg-foreground px-6 font-semibold text-background"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Play again
                </motion.button>
                {filter !== 'All Cases' && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => resetRound('All Cases')}
                    className="h-12 rounded-full border-2 border-border px-6 font-semibold"
                  >
                    Try all categories
                  </motion.button>
                )}
              </div>

              {answers.some((a) => !a.correct) && (
                <div className="flex flex-col gap-2 rounded-3xl bg-secondary/50 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    <Lightbulb className="size-4 text-coral" aria-hidden="true" />
                    Pearls to review
                  </p>
                  {answers
                    .filter((a) => !a.correct)
                    .map((a) => {
                      const missed = caseCards.find((c) => c.id === a.cardId)
                      if (!missed) return null
                      return (
                        <div key={a.cardId} className="rounded-2xl bg-card p-3 ring-1 ring-border">
                          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-coral">{missed.category}</p>
                          <p className="mt-0.5 text-sm font-bold leading-snug">{missed.prompt}</p>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{missed.takeaway}</p>
                        </div>
                      )
                    })}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key={`${filter}-${card.id}`}
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -28 }}
              transition={SPRING}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-xs font-semibold uppercase tracking-widest text-coral">
                  {card.category} · {index + 1}/{cases.length}
                </p>
                <div className="flex gap-1.5" aria-hidden="true">
                  {cases.map((item, i) => (
                    <span
                      key={item.id}
                      className={cn(
                        'h-1.5 w-5 rounded-full',
                        i < index || (i === index && picked) ? 'bg-primary' : 'bg-secondary',
                      )}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-2xl bg-secondary/60 px-4 py-3 ring-1 ring-border">
                <Stethoscope className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Patient context &amp; vitals</p>
                  <p className="mt-0.5 text-pretty text-sm font-semibold leading-relaxed">{card.context}</p>
                </div>
              </div>

              <h3 className="text-balance text-2xl font-extrabold tracking-tight sm:text-3xl">{card.prompt}</h3>
              <div className="grid gap-2">
                {card.options.map((option) => {
                  const show = picked !== null
                  const chosen = picked === option.id
                  return (
                    <motion.button
                      key={option.id}
                      type="button"
                      whileTap={picked ? undefined : { scale: 0.96 }}
                      disabled={picked !== null}
                      onClick={() => pick(option.id, option.correct)}
                      className={cn(
                        'flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base font-semibold',
                        !show && 'border-border bg-background hover:border-primary/40',
                        show && option.correct && 'border-primary bg-primary text-primary-foreground',
                        show && chosen && !option.correct && 'border-coral bg-coral/15',
                        show && !option.correct && !chosen && 'border-border opacity-50',
                      )}
                    >
                      <span>{option.label}</span>
                      {show && option.correct ? <Check className="size-4 shrink-0" aria-hidden="true" /> : null}
                      {show && chosen && !option.correct ? <X className="size-4 shrink-0 text-coral" aria-hidden="true" /> : null}
                    </motion.button>
                  )
                })}
              </div>

              <AnimatePresence>
                {picked ? (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={SPRING}
                    className="flex flex-col gap-3"
                  >
                    <div className="flex flex-col gap-2.5 rounded-2xl border border-primary/25 bg-primary/5 p-4">
                      <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-primary">
                        <Lightbulb className="size-4" aria-hidden="true" />
                        Clinical pearl
                      </p>
                      <p className="text-pretty text-sm font-semibold leading-relaxed">{card.takeaway}</p>
                      <ul className="flex flex-col gap-2 border-t border-primary/20 pt-2.5">
                        {card.options.map((option) => (
                          <li key={option.id} className="flex items-start gap-2 text-xs leading-relaxed">
                            <span
                              className={cn(
                                'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full',
                                option.correct ? 'bg-primary text-primary-foreground' : 'bg-coral/20 text-coral',
                              )}
                            >
                              {option.correct ? (
                                <Check className="size-2.5" aria-hidden="true" />
                              ) : (
                                <X className="size-2.5" aria-hidden="true" />
                              )}
                            </span>
                            <span className={cn(option.correct ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
                              <strong className={option.correct ? 'text-primary' : 'text-foreground'}>{option.label}:</strong>{' '}
                              {option.feedback}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        setPicked(null)
                        setIndex((value) => value + 1)
                      }}
                      className="h-12 rounded-full bg-foreground font-semibold text-background"
                    >
                      {index === cases.length - 1 ? 'See scorecard' : 'Next case'}
                    </motion.button>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Tilt>
  )
}
