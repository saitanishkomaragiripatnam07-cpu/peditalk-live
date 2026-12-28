'use client'

import { useState } from 'react'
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
import {
  buildSpanishSbar,
  translateKnown,
  translateText,
  translateUrgencyLabel,
  type Language,
} from '@/lib/spanish'
import { cn } from '@/lib/utils'

export function FamilySummary({ summary }: { summary: SharedSummary }) {
  const { printPass } = usePrintPass()
  const [lang, setLang] = useState<Language>('en')
  const [split, setSplit] = useState(false)
  const passData = summaryToPassData(summary)
  const urgency = getUrgencyMeta(summary.severity, summary.redFlags)
  const allSymptoms = getAllConcerns(passData)
  const flagged = hasHighRiskFlag(summary.redFlags)
  const generated = [summary.date, summary.time].filter(Boolean).join(' · ')
  const es = lang === 'es'
  const tr = (value: string) => (es ? translateKnown(value) : value)
  const tt = (value?: string) => (es ? translateText(value) : value ?? '')
  const l = (en: string, esText: string) => (es ? esText : en)
  const sbar = es ? buildSpanishSbar(passData) : buildSbar(passData)
  const urgencyLabel = es ? translateUrgencyLabel(urgency.label) : urgency.label
  const patientTitle = [
    summary.patientName || l('Patient', 'Paciente'),
    summary.age ? `${l('Age', 'Edad')} ${summary.age}` : null,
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
              {l('Clinical Summary', 'Resumen clínico')}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right font-mono text-xs text-muted-foreground">
              {summary.id && <p className="font-extrabold text-foreground">{summary.id}</p>}
              {generated && <p>{generated}</p>}
            </div>
            <div
              className="flex items-center overflow-hidden rounded-full border-2 border-border bg-card text-[11px] font-extrabold"
              role="group"
              aria-label="Summary language"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={!es}
                className={cn(
                  'px-2.5 py-1.5 leading-none transition-colors',
                  !es ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('es')}
                aria-pressed={es}
                className={cn(
                  'px-2.5 py-1.5 leading-none transition-colors',
                  es ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                ES
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSplit((value) => !value)}
              aria-pressed={split}
              className={cn(
                'flex h-10 items-center gap-1.5 rounded-full border-2 px-3.5 text-[11px] font-extrabold transition-colors',
                split ? 'border-coral bg-coral text-coral-foreground' : 'border-border bg-card text-foreground hover:border-coral/50',
              )}
            >
              <Stethoscope className="size-3.5" aria-hidden="true" />
              {split ? l('Hide Exam Split', 'Ocultar modo consultorio') : l('Exam-Room EN | ES', 'Modo consultorio EN | ES')}
            </button>
            <button
              type="button"
              onClick={() => printPass(passData)}
              className="hidden h-10 items-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-semibold text-background sm:inline-flex"
            >
              <Printer className="size-3.5" aria-hidden="true" />
              {l('Print / PDF', 'Imprimir / PDF')}
            </button>
          </div>
        </header>

        {es && (
          <p className="-mt-2 rounded-2xl bg-primary/10 px-4 py-2.5 text-xs font-semibold text-primary">
            Traducción al español para el consultorio. En una emergencia, llame al 911.
          </p>
        )}

        {/* Highlighted Situation Urgency Banner */}
        <section
          aria-label={l('Situation urgency level', 'Nivel de urgencia de la situación')}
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
                {l('Situation Urgency', 'Urgencia de la situación')}
              </p>
              <p className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                {summary.severity
                  ? urgencyLabel
                  : urgency.level === 'High'
                    ? urgencyLabel
                    : l('Not specified', 'No especificado')}
              </p>
            </div>
          </div>
          <p className="max-w-xs text-sm font-semibold leading-snug sm:text-right">
            {es
              ? urgency.level === 'High'
                ? 'Urgencia alta: avise al personal de inmediato y busque atención el mismo día. Llame al 911 en una emergencia.'
                : urgency.level === 'Moderate'
                  ? 'Impacto moderado: mencione cómo ha cambiado durante la consulta.'
                  : 'Impacto bajo: adecuado para hablar en una visita pediátrica de rutina.'
              : urgency.hint}
          </p>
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
                {l('Patient Summary', 'Resumen del paciente')}
              </p>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{patientTitle}</h1>
              {summary.relationship && (
                <p className="text-xs font-semibold text-muted-foreground">
                  {`${l('Submitted by:', 'Enviado por:')} ${tr(summary.relationship)}`}
                </p>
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
                {l('Known Allergies', 'Alergias conocidas')}
              </p>
              <p className="mt-1 text-sm font-extrabold">
                {summary.allergies ? tt(summary.allergies) : l('None reported', 'Ninguna reportada')}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-background p-3.5">
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                <Thermometer className="size-3.5 text-primary" aria-hidden="true" />
                {l('Temperature', 'Temperatura')}
              </p>
              <p className="mt-1 text-sm font-bold">
                {summary.temperature || l('Not measured', 'No medida')}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-background p-3.5">
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                <Pill className="size-3.5 text-primary" aria-hidden="true" />
                {l('Meds / Remedies Tried', 'Medicamentos / remedios probados')}
              </p>
              <p className="mt-1 text-sm font-bold">
                {summary.medsTried ? tt(summary.medsTried) : l('None reported', 'Ninguno reportado')}
              </p>
            </div>
          </div>

          {/* Presenting Concerns + Narrative */}
          <div className="flex flex-col gap-2.5">
            <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
              <Stethoscope className="size-4 text-primary" aria-hidden="true" />
              {l('What Happened · Presenting Concerns', 'Qué ocurrió · Motivos de consulta')}
            </p>
            <div className="rounded-2xl bg-background p-4 sm:p-5">
              {allSymptoms.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {allSymptoms.map((symptom) => (
                    <span
                      key={symptom}
                      className="rounded-full bg-primary/12 px-3 py-1 text-xs font-bold text-primary"
                    >
                      {tr(symptom)}
                    </span>
                  ))}
                </div>
              )}
              <p className="text-pretty text-base font-medium leading-relaxed text-foreground sm:text-lg">
                {summary.description
                  ? tt(summary.description)
                  : summary.category
                    ? tr(summary.category)
                    : l('No additional description provided.', 'No se agregó descripción.')}
              </p>
            </div>
          </div>

          {/* Duration, Course, Triggers, Relievers */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-background p-4">
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                <Clock className="size-3.5 text-primary" aria-hidden="true" />
                {l('Duration & Pattern', 'Duración y patrón')}
              </p>
              <p className="mt-1.5 text-base font-extrabold">
                {summary.duration ? tr(summary.duration) : l('Not specified', 'No especificado')}
              </p>
              {summary.course && (
                <p className="mt-0.5 text-sm font-semibold text-muted-foreground">
                  {`${l('Course:', 'Patrón:')} ${tr(summary.course)}`}
                </p>
              )}
            </div>
            {(summary.triggers || summary.relievers) && (
              <div className="rounded-2xl bg-background p-4">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  {l('Triggers & Relief', 'Desencadenantes y alivio')}
                </p>
                {summary.triggers && (
                  <p className="mt-1.5 text-sm">
                    <span className="font-bold">{l('Worse with:', 'Empeora con:')}</span> {tt(summary.triggers)}
                  </p>
                )}
                {summary.relievers && (
                  <p className="mt-1 text-sm">
                    <span className="font-bold">{l('Better with:', 'Mejora con:')}</span>{' '}
                    {tt(summary.relievers)}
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
              {l('Associated Symptoms & Safety Screening', 'Síntomas asociados y señales de seguridad')}
            </p>
            {summary.redFlags.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {summary.redFlags.map((flag) => (
                  <span
                    key={flag}
                    className="rounded-lg bg-card px-2.5 py-1 text-xs font-bold text-foreground ring-1 ring-border"
                  >
                    ✓ {tr(flag)}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-sm font-medium text-muted-foreground">
                {l(
                  'No listed associated safety flags were checked.',
                  'No se marcaron señales de seguridad asociadas.',
                )}
              </p>
            )}
          </div>

          {/* Priority Question & Visit Goal */}
          {summary.question && (
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-coral">
                  <MessageCircleQuestion className="size-4" aria-hidden="true" />
                  {l('Priority Question for the Doctor', 'Pregunta prioritaria para el médico')}
                </p>
                {summary.visitGoal && (
                  <span className="rounded-full bg-coral/15 px-3 py-0.5 text-xs font-bold text-foreground">
                    {`${l('Goal:', 'Meta:')} ${tr(summary.visitGoal)}`}
                  </span>
                )}
              </div>
              <blockquote className="rounded-2xl bg-coral px-5 py-4 text-pretty text-lg font-bold leading-snug text-coral-foreground shadow-sm sm:text-xl">
                {`“${tt(summary.question)}”`}
              </blockquote>
              {summary.extraQuestion && (
                <p className="px-1 text-sm font-semibold text-muted-foreground">
                  {`${l('Additional question:', 'Pregunta adicional:')} “${tt(summary.extraQuestion)}”`}
                </p>
              )}
            </div>
          )}

          {/* Doctor-ready SBAR */}
          <div className="flex flex-col gap-2.5">
            <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
              <Stethoscope className="size-4" aria-hidden="true" />
              {l('Doctor-Ready 30-Second SBAR', 'SBAR de 30 segundos para el médico')}
            </p>
            <div className="flex flex-col gap-2 rounded-2xl border border-primary/25 bg-primary/5 p-4 text-sm leading-relaxed">
              <p><strong className="text-primary">S:</strong> {sbar.situation}</p>
              <p><strong className="text-primary">B:</strong> {sbar.background}</p>
              <p><strong className="text-primary">A:</strong> {sbar.assessment}</p>
              <p><strong className="text-primary">R:</strong> {sbar.request}</p>
              {summary.vitals && (
                <p className="border-t border-primary/20 pt-2 text-xs font-semibold text-muted-foreground">
                  {`${l('Vitals:', 'Signos vitales:')} ${tt(summary.vitals)}`}
                </p>
              )}
              {summary.pinnedQuestions.length > 0 && (
                <p className="text-xs font-semibold text-muted-foreground">
                  {`${l('Pinned questions:', 'Preguntas fijadas:')} ${summary.pinnedQuestions.map(tt).join(' · ')}`}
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
              {l('Print / Save PDF (Clinical Sheet)', 'Imprimir / Guardar PDF (hoja clínica)')}
            </motion.button>
            <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground sm:justify-end">
              <Info className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
              {l('Educational summary only · Call 911 in an emergency', 'Resumen educativo solamente · Llame al 911 en una emergencia')}
            </p>
          </div>
        </article>

        {/* Split-screen EN | ES Exam-Room Mode */}
        {split && (
          <section
            aria-label="Exam-room split screen English and Spanish"
            className="rounded-[2rem] border border-border bg-card p-5 shadow-xl shadow-foreground/5 sm:p-6"
          >
            <p className="mb-3 text-center font-mono text-[10px] font-extrabold uppercase tracking-[0.2em] text-primary">
              Exam-Room Mode · English | Español
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              {(['en', 'es'] as const).map((colLang) => {
                const colEs = colLang === 'es'
                const trCol = (v: string) => (colEs ? translateKnown(v) : v)
                const ttCol = (v?: string) => (colEs ? translateText(v) : v ?? '')
                const sbarCol = colEs ? buildSpanishSbar(passData) : buildSbar(passData)
                const labels = colEs
                  ? { lang: 'Español', concerns: 'Motivos de consulta', story: 'Qué ocurrió', question: 'Pregunta prioritaria', sbar: 'SBAR de 30 segundos', flags: 'Señales de seguridad' }
                  : { lang: 'English', concerns: 'Presenting concerns', story: 'What happened', question: 'Priority question', sbar: '30-second SBAR', flags: 'Safety flags' }
                return (
                  <div
                    key={colLang}
                    lang={colLang}
                    className={cn(
                      'flex flex-col gap-2.5 rounded-2xl p-4 text-left',
                      colEs ? 'bg-primary/8 ring-1 ring-primary/25' : 'bg-secondary/40 ring-1 ring-border',
                    )}
                  >
                    <p className="font-mono text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground">{labels.lang}</p>
                    <div>
                      <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{labels.concerns}</p>
                      <p className="mt-0.5 text-sm font-extrabold">{allSymptoms.map(trCol).join(' · ') || '—'}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{labels.story}</p>
                      <p className="mt-0.5 text-xs font-medium leading-relaxed">{ttCol(summary.description || summary.category) || '—'}</p>
                    </div>
                    <div className="rounded-xl bg-coral/15 p-3 ring-1 ring-coral/35">
                      <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-[#C2410C]">{labels.question}</p>
                      <p className="mt-0.5 text-sm font-extrabold leading-snug">“{ttCol(summary.question)}”</p>
                    </div>
                    {summary.redFlags.length > 0 && (
                      <div>
                        <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{labels.flags}</p>
                        <p className="mt-0.5 text-xs font-semibold">{summary.redFlags.map(trCol).join(' · ')}</p>
                      </div>
                    )}
                    <div>
                      <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{labels.sbar}</p>
                      <div className="mt-1 flex flex-col gap-1 text-[11px] leading-snug">
                        <p><strong className="text-primary">S:</strong> {sbarCol.situation}</p>
                        <p><strong className="text-primary">B:</strong> {sbarCol.background}</p>
                        <p><strong className="text-primary">A:</strong> {sbarCol.assessment}</p>
                        <p><strong className="text-primary">R:</strong> {sbarCol.request}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            <p className="mt-3 text-center text-[10px] text-muted-foreground">
              Spanish is a best-effort translation for the exam room. In an emergency, call 911.
            </p>
          </section>
        )}

        {/* Small link at very bottom to open full app */}
        <footer className="flex flex-col items-center gap-2 pt-2 text-center">
          <a
            href="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
          >
            {l('Open Full PediTalk App', 'Abrir la aplicación completa de PediTalk')}
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </footer>
      </motion.main>
    </div>
  )
}
