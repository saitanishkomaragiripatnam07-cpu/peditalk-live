'use client'

import { motion } from 'motion/react'
import {
  AlertTriangle,
  ArrowUpRight,
  Clock,
  Info,
  MessageCircleQuestion,
  Printer,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from 'lucide-react'
import { Logo } from './logo'
import { getUrgencyMeta, type SharedSummary } from '@/lib/share-link'
import { cn } from '@/lib/utils'

export function FamilySummary({ summary }: { summary: SharedSummary }) {
  const urgency = getUrgencyMeta(summary.severity)
  const generated = [summary.date, summary.time].filter(Boolean).join(' · ')
  const patientTitle = [summary.patientName || 'Patient', summary.age ? `Age ${summary.age}` : null]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="min-h-screen bg-background px-4 py-8 sm:px-6 sm:py-12 print:bg-white print:p-0">
      <motion.main
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        className="mx-auto flex w-full max-w-2xl flex-col gap-6"
      >
        {/* Minimal standalone header */}
        <header className="flex items-center justify-between gap-4 border-b border-border pb-4 print:pb-3">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden h-4 w-px bg-border sm:inline-block" aria-hidden="true" />
            <span className="hidden font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground sm:inline">
              Clinical Summary
            </span>
          </div>
          <div className="text-right font-mono text-xs text-muted-foreground">
            {summary.id && <p className="font-bold text-foreground">{summary.id}</p>}
            {generated && <p>{generated}</p>}
          </div>
        </header>

        {/* Highlighted Situation Urgency Banner */}
        <section
          aria-label="Situation urgency level"
          className={cn(
            'flex flex-col justify-between gap-3 rounded-3xl border-2 p-5 sm:flex-row sm:items-center sm:p-6',
            urgency.soft,
            urgency.border,
          )}
        >
          <div className="flex items-center gap-3.5">
            <span className={cn('flex size-12 shrink-0 items-center justify-center rounded-2xl', urgency.bg)}>
              {urgency.level === 'High' ? (
                <AlertTriangle className="size-6" aria-hidden="true" />
              ) : (
                <ShieldCheck className="size-6" aria-hidden="true" />
              )}
            </span>
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] opacity-80">
                Situation Urgency
              </p>
              <p className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                {summary.severity ? urgency.label : 'Not specified'}
              </p>
            </div>
          </div>
          <p className="max-w-xs text-sm font-semibold leading-snug sm:text-right">{urgency.hint}</p>
        </section>

        {/* Standalone Report Card */}
        <article className="flex flex-col gap-5 rounded-[2rem] border border-border bg-card p-6 shadow-xl shadow-foreground/5 sm:p-8 print:rounded-2xl print:shadow-none">
          {/* Patient Identity */}
          <div className="flex items-center gap-3.5 border-b border-border pb-5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <UserRound className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Patient
              </p>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{patientTitle}</h1>
              {summary.relationship && (
                <p className="text-xs font-semibold text-muted-foreground">{summary.relationship}</p>
              )}
            </div>
          </div>

          {/* What Happened */}
          <div className="flex flex-col gap-2">
            <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
              <Stethoscope className="size-4 text-primary" aria-hidden="true" />
              What Happened
            </p>
            <div className="rounded-2xl bg-background p-4 sm:p-5">
              {summary.category && (
                <span className="mb-2 inline-block rounded-full bg-primary/12 px-3 py-1 text-xs font-bold text-primary">
                  {summary.category}
                </span>
              )}
              <p className="text-pretty text-base font-medium leading-relaxed text-foreground sm:text-lg">
                {summary.description || summary.category || 'No additional description provided.'}
              </p>
            </div>
          </div>

          {/* Duration */}
          {summary.duration && (
            <div className="flex items-center justify-between gap-4 rounded-2xl bg-background p-4 sm:p-5">
              <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                <Clock className="size-4 text-primary" aria-hidden="true" />
                Duration
              </p>
              <p className="text-right text-base font-extrabold sm:text-lg">{summary.duration}</p>
            </div>
          )}

          {/* Priority Question */}
          {summary.question && (
            <div className="flex flex-col gap-2">
              <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-coral">
                <MessageCircleQuestion className="size-4" aria-hidden="true" />
                Priority Question for the Doctor
              </p>
              <blockquote className="rounded-2xl bg-coral px-5 py-4 text-pretty text-lg font-bold leading-snug text-coral-foreground shadow-sm sm:text-xl">
                {`“${summary.question}”`}
              </blockquote>
            </div>
          )}

          {/* Action Bar */}
          <div className="flex flex-col gap-3 pt-2 print:hidden sm:flex-row sm:items-center sm:justify-between">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => window.print()}
              className="flex h-12 items-center justify-center gap-2 rounded-full bg-foreground px-6 text-sm font-semibold text-background shadow-lg shadow-foreground/15"
            >
              <Printer className="size-4" aria-hidden="true" />
              Print / Save PDF
            </motion.button>
            <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground sm:justify-end">
              <Info className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
              Educational summary only · Call 911 in an emergency
            </p>
          </div>
        </article>

        {/* Small link at very bottom to open full app */}
        <footer className="flex flex-col items-center gap-2 pt-2 text-center print:hidden">
          <a
            href="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
          >
            Open Full PediTalk App
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </footer>
      </motion.main>
    </div>
  )
}
