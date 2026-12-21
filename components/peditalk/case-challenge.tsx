'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Flame, X } from 'lucide-react'
import { Tilt } from './tilt'
import { caseCards } from '@/lib/peditalk-data'
import { SPRING } from '@/lib/motion'
import { useQuiz } from '@/lib/progress'
import { cn } from '@/lib/utils'

export function CaseChallenge() {
  const quiz = useQuiz()
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [roundCorrect, setRoundCorrect] = useState(0)
  const card = caseCards[index]
  const done = index >= caseCards.length

  const pick = (id: string, correct: boolean) => {
    if (picked) return
    setPicked(id)
    if (correct) setRoundCorrect((count) => count + 1)
    quiz.record(correct)
  }

  return (
    <Tilt max={4} className="mx-auto w-full max-w-3xl">
      <div className="overflow-hidden rounded-[2rem] border border-border bg-card p-5 shadow-xl shadow-foreground/5 sm:p-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex gap-1.5" aria-hidden="true">
            {caseCards.map((item, i) => (
              <span key={item.id} className={cn('h-1.5 w-6 rounded-full', i <= index && !done ? 'bg-primary' : 'bg-secondary', done && 'bg-primary')} />
            ))}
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
              key="done"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={SPRING}
              className="flex flex-col items-center gap-3 py-6 text-center"
            >
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-coral">Round complete</p>
              <h3 className="text-4xl font-extrabold tracking-tight">
                {roundCorrect}/{caseCards.length} sharp
              </h3>
              <p className="max-w-sm text-pretty text-base text-muted-foreground">
                Best streak {quiz.bestStreak}. Scores stay on this device{quiz.xp ? ` · ${quiz.xp} XP total` : ''}.
              </p>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  setIndex(0)
                  setPicked(null)
                  setRoundCorrect(0)
                }}
                className="mt-2 h-12 rounded-full bg-foreground px-6 font-semibold text-background"
              >
                Play again
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -28 }}
              transition={SPRING}
              className="flex flex-col gap-4"
            >
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-coral">
                {card.kicker} · {index + 1}/5
              </p>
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
                    <p className="rounded-2xl bg-secondary px-4 py-3 text-pretty text-sm font-medium leading-relaxed">
                      {card.takeaway}
                    </p>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        setPicked(null)
                        setIndex((value) => value + 1)
                      }}
                      className="h-12 rounded-full bg-foreground font-semibold text-background"
                    >
                      {index === caseCards.length - 1 ? 'See score' : 'Next card'}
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
