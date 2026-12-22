'use client'

import { motion } from 'motion/react'
import {
  AlertTriangle,
  ArrowUpRight,
  Clock,
  Info,
  MessageCircleQuestion,
  Pill,
  Printer,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Thermometer,
  UserRound,
} from 'lucide-react'
import { Logo } from './logo'
import { usePrintPass } from './print-provider'
import { getAllConcerns, hasHighRiskFlag } from '@/lib/pass-types'
import { getUrgencyMeta, summaryToPassData, type SharedSummary } from '@/lib/share-link'
import { buildSbar } from '@/lib/clinical'
import { cn } from '@/lib/utils'

export function FamilySummary({ summary }: { summary: SharedSummary }) {
  const { printPass } = usePrintPass()
  const passData = summaryToPassData(summary)
  const urgency = getUrgencyMeta(summary.severity, summary.redFlags)
  const allSymptoms = getAllConcerns(passData)
  const flagged = hasHighRiskFlag(summary.redFlags)
  const generated = [summary.date, summary.time].filter(Boolean).join(' · ')
  const sbar = buildSbar(passData)
  const patientTitle = [
    summary.patientName || 'Patient',
    summary.age ? `Age ${summary.age}` : null,
    summary.weight || null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="min-h-screen bg-background px-4 py-8 sm:px-6 sm:py-12">
      <motion.main
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        className="mx-auto flex w-full max-w-3xl flex-col gap-5"
      >
        {/* Minimal standalone header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden h-4 w-px bg-border sm:inline-block" aria-hidden="true" />
            <span className="hidden font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground sm:inline">
              Clinical Summary
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right font-mono text-xs text-muted-foreground">
              {summary.id && <p className="font-extrabold text-foreground">{summary.id}</p>}
              {generated && <p>{generated}</p>}
            </div>
            <button
              type="button"
              onClick={() => printPass(passData)}
              className="hidden h-10 items-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-semibold text-background sm:inline-flex"
            >
              <Printer className="size-3.5" aria-hidden="true" />
              Print / PDF
            </button>
          </div>
        </header>

        {/* Highlighted Situation Urgency Banner */}
        <section
          aria-label="Situation urgency level"
          className={cn(
            'flex flex-col justify-between gap-3 rounded-3xl border-2 border-l-[8px] p-5 sm:flex-row sm:items-center sm:p-6',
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
                {summary.severity ? urgency.label : urgency.level === 'High' ? urgency.label : 'Not specified'}
              </p>
            </div>
          </div>
          <p className="max-w-xs text-sm font-semibold leading-snug sm:text-right">{urgency.hint}</p>
        </section>

        {/* Standalone Report Card */}
        <article className="flex flex-col gap-5 rounded-[2rem] border border-border bg-card p-6 shadow-xl shadow-foreground/5 sm:p-8">
          {/* Patient Identity */}
          <div className="flex items-center gap-3.5 border-b border-border pb-5">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <UserRound className="size-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Patient Summary
              </p>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{patientTitle}</h1>
              {summary.relationship && (
                <p className="text-xs font-semibold text-muted-foreground">{`Submitted by: ${summary.relationship}`}</p>
              )}
            </div>
          </div>

          {/* Safety Strip: Allergies, Temp, Meds */}
          <div className="grid gap-2.5 sm:grid-cols-3">
            <div
              className={cn(
                'rounded-2xl border p-3.5',
                summary.allergies
                  ? 'border-red-500/45 bg-red-50 text-red-950'
                  : 'border-border bg-background',
              )}
            >
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] opacity-80">
                <ShieldAlert className={cn('size-3.5', summary.allergies ? 'text-red-600' : 'text-muted-foreground')} aria-hidden="true" />
                Known Allergies
              </p>
              <p className="mt-1 text-sm font-extrabold">{summary.allergies || 'None reported'}</p>
            </div>
            <div className="rounded-2xl border border-border bg-background p-3.5">
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                <Thermometer className="size-3.5 text-primary" aria-hidden="true" />
                Temperature
              </p>
              <p className="mt-1 text-sm font-bold">{summary.temperature || 'Not measured'}</p>
            </div>
            <div className="rounded-2xl border border-border bg-background p-3.5">
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                <Pill className="size-3.5 text-primary" aria-hidden="true" />
                Meds / Remedies Tried
              </p>
              <p className="mt-1 text-sm font-bold">{summary.medsTried || 'None reported'}</p>
            </div>
          </div>

          {/* Presenting Concerns + Narrative */}
          <div className="flex flex-col gap-2.5">
            <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
              <Stethoscope className="size-4 text-primary" aria-hidden="true" />
              What Happened · Presenting Concerns
            </p>
            <div className="rounded-2xl bg-background p-4 sm:p-5">
              {allSymptoms.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {allSymptoms.map((symptom) => (
                    <span
                      key={symptom}
                      className="rounded-full bg-primary/12 px-3 py-1 text-xs font-bold text-primary"
                    >
                      {symptom}
                    </span>
                  ))}
                </div>
              )}
              <p className="text-pretty text-base font-medium leading-relaxed text-foreground sm:text-lg">
                {summary.description || summary.category || 'No additional description provided.'}
              </p>
            </div>
          </div>

          {/* Duration, Course, Triggers, Relievers */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-background p-4">
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                <Clock className="size-3.5 text-primary" aria-hidden="true" />
                Duration &amp; Pattern
              </p>
              <p className="mt-1.5 text-base font-extrabold">{summary.duration || 'Not specified'}</p>
              {summary.course && (
                <p className="mt-0.5 text-sm font-semibold text-muted-foreground">{`Course: ${summary.course}`}</p>
              )}
            </div>
            {(summary.triggers || summary.relievers) && (
              <div className="rounded-2xl bg-background p-4">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  Triggers &amp; Relief
                </p>
                {summary.triggers && (
                  <p className="mt-1.5 text-sm">
                    <span className="font-bold">Worse with:</span> {summary.triggers}
                  </p>
                )}
                {summary.relievers && (
                  <p className="mt-1 text-sm">
                    <span className="font-bold">Better with:</span> {summary.relievers}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Associated Safety Screening */}
          <div
            className={cn(
              'rounded-2xl border p-4',
              flagged ? 'border-red-500/45 bg-red-50/80' : 'border-border bg-secondary/35',
            )}
          >
            <p
              className={cn(
                'font-mono text-[10px] font-bold uppercase tracking-[0.18em]',
                flagged ? 'text-red-700' : 'text-muted-foreground',
              )}
            >
              Associated Symptoms &amp; Safety Screening
            </p>
            {summary.redFlags.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {summary.redFlags.map((flag) => (
                  <span
                    key={flag}
                    className="rounded-lg bg-card px-2.5 py-1 text-xs font-bold text-foreground ring-1 ring-border"
                  >
                    ✓ {flag}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-sm font-medium text-muted-foreground">
                No listed associated safety flags were checked.
              </p>
            )}
          </div>

          {/* Priority Question & Visit Goal */}
          {summary.question && (
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-coral">
                  <MessageCircleQuestion className="size-4" aria-hidden="true" />
                  Priority Question for the Doctor
                </p>
                {summary.visitGoal && (
                  <span className="rounded-full bg-coral/15 px-3 py-0.5 text-xs font-bold text-foreground">
                    {`Goal: ${summary.visitGoal}`}
                  </span>
                )}
              </div>
              <blockquote className="rounded-2xl bg-coral px-5 py-4 text-pretty text-lg font-bold leading-snug text-coral-foreground shadow-sm sm:text-xl">
                {`“${summary.question}”`}
              </blockquote>
              {summary.extraQuestion && (
                <p className="px-1 text-sm font-semibold text-muted-foreground">
                  {`Additional question: “${summary.extraQuestion}”`}
                </p>
              )}
            </div>
          )}

          {/* Doctor-ready SBAR */}
          <div className="flex flex-col gap-2.5">
            <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
              <Stethoscope className="size-4" aria-hidden="true" />
              Doctor-Ready 30-Second SBAR
            </p>
            <div className="flex flex-col gap-2 rounded-2xl border border-primary/25 bg-primary/5 p-4 text-sm leading-relaxed">
              <p><strong className="text-primary">S:</strong> {sbar.situation}</p>
              <p><strong className="text-primary">B:</strong> {sbar.background}</p>
              <p><strong className="text-primary">A:</strong> {sbar.assessment}</p>
              <p><strong className="text-primary">R:</strong> {sbar.request}</p>
              {summary.vitals && (
                <p className="border-t border-primary/20 pt-2 text-xs font-semibold text-muted-foreground">
                  Vitals: {summary.vitals}
                </p>
              )}
              {summary.pinnedQuestions.length > 0 && (
                <p className="text-xs font-semibold text-muted-foreground">
                  Pinned questions: {summary.pinnedQuestions.join(' · ')}
                </p>
              )}
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => printPass(passData)}
              className="flex h-12 items-center justify-center gap-2 rounded-full bg-foreground px-6 text-sm font-semibold text-background shadow-lg shadow-foreground/15"
            >
              <Printer className="size-4" aria-hidden="true" />
              Print / Save PDF (Clinical Sheet)
            </motion.button>
            <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground sm:justify-end">
              <Info className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
              Educational summary only · Call 911 in an emergency
            </p>
          </div>
        </article>

        {/* Small link at very bottom to open full app */}
        <footer className="flex flex-col items-center gap-2 pt-2 text-center">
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
