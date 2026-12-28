'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  AlertTriangle,
  Check,
  ClipboardPlus,
  Home,
  MessageCircleQuestion,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react'
import { guideTopics, type GuideTopic } from '@/lib/peditalk-data'
import { useAppNav } from './navigation-context'
import { cn } from '@/lib/utils'

const spring = { type: 'spring', stiffness: 400, damping: 34 } as const

function TopicDrawer({
  topic,
  onClose,
  comfortChecked,
  onToggleComfort,
  onAddToPass,
  onAddQuestion,
}: {
  topic: GuideTopic
  onClose: () => void
  comfortChecked: string[]
  onToggleComfort: (item: string) => void
  onAddToPass: () => void
  onAddQuestion: (question: string) => void
}) {
  const Icon = topic.icon
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[70] bg-foreground/40 backdrop-blur-sm"
        aria-hidden="true"
      />
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-drawer-title"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 34 }}
        className="fixed inset-y-0 right-0 z-[75] flex w-full max-w-xl flex-col overflow-y-auto border-l border-border bg-card shadow-2xl shadow-foreground/20"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-border bg-card/95 px-5 py-4 backdrop-blur-xl sm:px-7">
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-primary">{topic.short}</p>
              <h3 id="guide-drawer-title" className="text-2xl font-extrabold tracking-tight">
                {topic.label}
              </h3>
            </div>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground"
            aria-label="Close topic panel"
          >
            <X className="size-4" aria-hidden="true" />
          </motion.button>
        </div>

        <div className="flex flex-col gap-6 px-5 py-6 sm:px-7">
          {/* What the doctor checks */}
          <div className="flex gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Stethoscope className="size-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">What the doctor checks</p>
              <p className="text-pretty text-base leading-relaxed sm:text-lg">{topic.checks}</p>
            </div>
          </div>

          {/* Symptom differentiators */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-2 rounded-3xl border border-border bg-background p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-primary">
                <Check className="size-4" aria-hidden="true" />
                What it usually feels like
              </p>
              <ul className="flex flex-col gap-2">
                {topic.feelsLike.map((line) => (
                  <li key={line} className="flex items-start gap-2 text-sm leading-relaxed text-foreground">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-2 rounded-3xl border border-red-500/35 bg-red-50/70 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-red-700">
                <AlertTriangle className="size-4" aria-hidden="true" />
                Red flags — urgent care today
              </p>
              <ul className="flex flex-col gap-2">
                {topic.urgentFlags.map((line) => (
                  <li key={line} className="flex items-start gap-2 text-sm font-medium leading-relaxed text-red-950">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-red-600" aria-hidden="true" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Questions to ask */}
          <div className="flex flex-col gap-3">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              <MessageCircleQuestion className="size-4 text-primary" aria-hidden="true" />
              Questions to ask the pediatrician
            </p>
            <ul className="grid gap-2">
              {topic.ask.map((q, i) => (
                <motion.li
                  key={q}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...spring, delay: 0.05 + i * 0.05 }}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3"
                >
                  <span className="flex-1 text-pretty text-base font-semibold leading-snug">{`“${q}”`}</span>
                  <button
                    type="button"
                    onClick={() => onAddQuestion(q)}
                    className="flex h-8 shrink-0 items-center gap-1 rounded-full bg-foreground px-3 text-[11px] font-bold text-background transition-transform hover:-translate-y-0.5"
                  >
                    <ClipboardPlus className="size-3.5" aria-hidden="true" />
                    Add to Pass
                  </button>
                </motion.li>
              ))}
            </ul>
          </div>

          {/* Safe home-comfort checklist */}
          <div className="flex flex-col gap-2.5 rounded-3xl border border-border bg-secondary/35 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              <Home className="size-4 text-primary" aria-hidden="true" />
              Safe home-comfort checklist
            </p>
            <ul className="flex flex-col gap-2">
              {topic.comfort.map((item) => {
                const id = `${topic.id}:${item}`
                const checked = comfortChecked.includes(id)
                return (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => onToggleComfort(item)}
                      aria-pressed={checked}
                      className={cn(
                        'flex w-full items-start gap-2.5 rounded-2xl border-2 px-3.5 py-2.5 text-left text-sm font-semibold transition-colors',
                        checked
                          ? 'border-primary bg-primary/10 text-foreground'
                          : 'border-transparent bg-card text-foreground hover:border-primary/30',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border-2',
                          checked ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background',
                        )}
                      >
                        {checked && <Check className="size-3" aria-hidden="true" />}
                      </span>
                      <span className={cn(checked && 'line-through decoration-primary/50')}>{item}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Fun fact */}
          <div className="flex items-start gap-3 rounded-3xl bg-coral/10 p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-coral text-coral-foreground">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Fun body fact</p>
              <p className="text-pretty text-base font-semibold leading-relaxed">{topic.fact}</p>
            </div>
          </div>
        </div>

        {/* Sticky action footer */}
        <div className="sticky bottom-0 mt-auto border-t border-border bg-card/95 px-5 py-4 backdrop-blur-xl sm:px-7">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={onAddToPass}
            className="flex h-13 w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 text-sm font-semibold text-background shadow-lg shadow-foreground/15"
          >
            <ClipboardPlus className="size-4" aria-hidden="true" />
            Add This Concern to My Checkup Pass
          </motion.button>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Opens the Checkup Pass with this concern and questions pre-filled in Step 2.
          </p>
        </div>
      </motion.aside>
    </>
  )
}

export function BodyGuide() {
  const { importToPass } = useAppNav()
  const [activeId, setActiveId] = useState<string | null>(null)
  const [comfortChecked, setComfortChecked] = useState<string[]>([])
  const active = guideTopics.find((t) => t.id === activeId) ?? null

  const toggleComfort = (topicId: string, item: string) => {
    const id = `${topicId}:${item}`
    setComfortChecked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const addToPass = (topic: GuideTopic) => {
    importToPass({
      step: 1,
      concernId: topic.concernId,
      concernLabel: topic.label,
      customSymptoms: [topic.label],
      description: `Body Guide concern: ${topic.label} (${topic.short}).`,
      extraQuestion: topic.ask[0],
    })
    setActiveId(null)
  }

  const addQuestionToPass = (topic: GuideTopic, question: string) => {
    importToPass({
      step: 3,
      concernId: topic.concernId,
      concernLabel: topic.label,
      customSymptoms: [topic.label],
      description: `Body Guide question (${topic.label}): ${question}`,
      extraQuestion: question,
    })
    setActiveId(null)
  }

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
              onClick={() => setActiveId(topic.id)}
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
              <span
                className={cn(
                  'relative hidden text-[11px] font-medium leading-tight sm:block',
                  selected ? 'opacity-85' : 'text-muted-foreground',
                )}
              >
                {topic.short}
              </span>
            </motion.button>
          )
        })}
      </div>

      <p id="guide-detail" className="text-center text-sm text-muted-foreground">
        Tap any body system to open the clinical drill-down: typical symptoms, urgent red flags, questions to ask, and a home-comfort checklist.
      </p>

      <AnimatePresence>
        {active ? (
          <TopicDrawer
            key={active.id}
            topic={active}
            onClose={() => setActiveId(null)}
            comfortChecked={comfortChecked}
            onToggleComfort={(item) => toggleComfort(active.id, item)}
            onAddToPass={() => addToPass(active)}
            onAddQuestion={(question) => addQuestionToPass(active, question)}
          />
        ) : null}
      </AnimatePresence>
    </div>
  )
}
