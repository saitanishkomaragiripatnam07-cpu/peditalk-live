'use client'

import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { AlertTriangle, BookOpen, Columns2, Pill, ShieldAlert, Siren, Thermometer, UserRound } from 'lucide-react'
import { LogoMark } from './logo'
import { getAllConcerns, hasHighRiskFlag, type PassData } from '@/lib/pass-types'
import { buildShareUrl, getUrgencyMeta, useOrigin } from '@/lib/share-link'
import { buildSbar, buildSoap, buildTrajectory } from '@/lib/clinical'
import {
  UI,
  buildSpanishSbar,
  translateKnown,
  translateText,
  translateUrgencyLabel,
  type Language,
} from '@/lib/spanish'
import { UrgentCareCard } from './urgent-care-card'
import { SparklineChart } from './trajectory-sparkline'
import { cn } from '@/lib/utils'

export type Relationship = 'Self / Teen' | 'Child' | 'Family Member'
export type { PassData } from '@/lib/pass-types'

function PlainEnglishPanel({ data, es }: { data: PassData; es: boolean }) {
  const urgency = getUrgencyMeta(data.severity, data.redFlags)
  const tempMatch = data.temperature?.match(/(\d+(?:\.\d+)?)/)
  const tempValue = tempMatch ? Number(tempMatch[1]) : null
  const isFever = tempValue !== null && tempValue >= 100.4
  return (
    <div className="flex flex-col gap-2 text-left text-foreground">
      <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
        <BookOpen className="size-3.5" aria-hidden="true" />
        {es ? 'Qué significa este pase en lenguaje claro' : 'What this pass means in plain English'}
      </p>
      <p className="text-[11.5px] font-semibold leading-relaxed">
        {es
          ? `La urgencia ${urgency.score}/10 mide cuánto afecta esto la vida diaria. 1–3 es bajo, 4–7 es moderado y 8–10 o una señal de riesgo es alto. No es un diagnóstico ni una decisión médica.`
          : `Urgency ${urgency.score}/10 measures how much this is affecting daily life. 1–3 is low, 4–7 is moderate, and 8–10 (or a red-flag symptom) is high. It is not a diagnosis or a medical decision.`}
      </p>
      <p className="text-[11.5px] font-semibold leading-relaxed">
        {es
          ? 'Los límites: esta puntuación es lo que reporta la familia. Solo un clínico puede valorar los síntomas. Si hay dificultad para respirar, desmayo o una emergencia, llama al 911.'
          : 'The limits: this score is what the family reports. Only a clinician can assess symptoms. If there is trouble breathing, fainting, or any emergency, call 911.'}
      </p>
      {data.temperature && (
        <p className="text-[11.5px] font-semibold leading-relaxed">
          {es
            ? `Temperatura ${data.temperature}: 100.4°F (38°C) o más suele contar como fiebre. Una sola lectura es una foto momentánea.`
            : `Temperature ${data.temperature}: 100.4°F (38°C) or higher usually counts as a fever. One reading is only a snapshot.`}
          {isFever && (es ? ' Esta lectura está en rango de fiebre.' : ' This reading is in the fever range.')}
        </p>
      )}
      <div className="border-t border-[#F1F5F9] pt-2">
        <p className="font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          {es ? 'Preguntas para hacer' : 'Questions to ask'}
        </p>
        <ul className="mt-1 flex flex-col gap-1 text-[11.5px] font-semibold leading-snug">
          <li>• “{data.question}”</li>
          <li>
            •{' '}
            {es
              ? '¿Qué debo vigilar en casa y cuándo debo regresar?'
              : 'What should I watch for at home, and when should I come back?'}
          </li>
          <li>
            •{' '}
            {es
              ? '¿Esta lectura o síntoma cambia lo que hacemos hoy?'
              : 'Does this reading or symptom change what we do today?'}
          </li>
        </ul>
      </div>
    </div>
  )
}

function ExamSplit({ data }: { data: PassData }) {
  const concerns = getAllConcerns(data)
  const enSbar = buildSbar(data)
  const esSbar = buildSpanishSbar(data)
  const cols: { lang: Language; label: string; sbar: typeof enSbar }[] = [
    { lang: 'en', label: 'English', sbar: enSbar },
    { lang: 'es', label: 'Español', sbar: esSbar },
  ]
  const rowLabel = (lang: Language, key: 'concerns' | 'story' | 'duration' | 'question' | 'sbar') => {
    const es = lang === 'es'
    if (key === 'concerns') return es ? 'Motivos de consulta' : 'Presenting concerns'
    if (key === 'story') return es ? 'Qué ocurrió' : 'What happened'
    if (key === 'duration') return es ? 'Duración y patrón' : 'Duration & pattern'
    if (key === 'question') return es ? 'Pregunta prioritaria' : 'Priority question'
    return es ? 'Guion SBAR de 30 segundos' : '30-second SBAR script'
  }
  return (
    <div className="w-full max-w-3xl rounded-md border border-border bg-white p-5">
      <p className="mb-3 text-center font-mono text-[10px] font-extrabold uppercase tracking-[0.16em] text-primary">
        Exam-Room Mode · English | Español
      </p>
      <div className="grid gap-5 sm:grid-cols-2 sm:divide-x sm:divide-[#F1F5F9]">
        {cols.map(({ lang, label, sbar }) => {
          const es = lang === 'es'
          const tr = (value: string) => (es ? translateKnown(value) : value)
          const tt = (value?: string) => (es ? translateText(value) : value ?? '')
          return (
            <div key={lang} lang={lang} className={cn('flex flex-col gap-2 text-left', es ? 'sm:pl-5' : 'sm:pr-5')}>
              <p className="font-mono text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">{label}</p>
              <div>
                <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
                  {rowLabel(lang, 'concerns')}
                </p>
                <p className="mt-0.5 text-xs font-extrabold leading-snug">{concerns.map(tr).join(' · ')}</p>
              </div>
              {data.description && (
                <div>
                  <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
                    {rowLabel(lang, 'story')}
                  </p>
                  <p className="mt-0.5 text-[11.5px] font-medium leading-snug">{tt(data.description)}</p>
                </div>
              )}
              <div>
                <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
                  {rowLabel(lang, 'duration')}
                </p>
                <p className="mt-0.5 text-[11.5px] font-bold">
                  {tr(data.duration)}
                  {data.course ? ` · ${tr(data.course)}` : ''}
                </p>
              </div>
              <div className="border-t border-[#F1F5F9] pt-1.5">
                <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-primary">
                  {rowLabel(lang, 'question')}
                </p>
                <p className="mt-0.5 text-xs font-extrabold leading-snug">{tt(data.question)}</p>
              </div>
              <div className="border-t border-[#F1F5F9] pt-1.5">
                <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
                  {rowLabel(lang, 'sbar')}
                </p>
                <div className="mt-1 flex flex-col gap-1 text-[10.5px] font-medium leading-snug">
                  <p><strong className="text-primary">S:</strong> {sbar.situation}</p>
                  <p><strong className="text-primary">B:</strong> {sbar.background}</p>
                  <p><strong className="text-primary">A:</strong> {sbar.assessment}</p>
                  <p><strong className="text-primary">R:</strong> {sbar.request}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function PassCard({
  data,
  className,
  notchClassName = 'bg-background',
  showSbar = false,
  showClinical = false,
  careAction = false,
  initialExamMode = false,
  compact = false,
}: {
  data: PassData
  className?: string
  notchClassName?: string
  showSbar?: boolean
  /** Compact live preview: sparkline + SBAR/SOAP summary. */
  showClinical?: boolean
  careAction?: boolean
  initialExamMode?: boolean
  compact?: boolean
}) {
  const origin = useOrigin()
  const [lang, setLang] = useState<Language>('en')
  const [careOpen, setCareOpen] = useState(false)
  const [plain, setPlain] = useState(false)
  const [examMode, setExamMode] = useState(initialExamMode)

  const shareUrl = origin ? buildShareUrl(data, origin) : ''
  const urgency = getUrgencyMeta(data.severity, data.redFlags)
  const allConcerns = getAllConcerns(data)
  const flagged = hasHighRiskFlag(data.redFlags)
  const displayDesc =
    data.description || data.note || (data.category && data.category !== data.concern ? data.concern : '')
  const stamp = [data.date, data.time].filter(Boolean).join(' · ')
  const hasPatient = Boolean(data.patientName || data.age || data.weight || data.relationship)
  const hasSafetyStrip = Boolean(data.allergies || data.temperature || data.medsTried || data.redFlags?.length)
  const vitalsParts = (data.vitals ?? '')
    .split('·')
    .map((part) => part.trim())
    .filter(Boolean)

  const es = lang === 'es'
  const ui = UI[lang]
  const tr = (value: string) => (es ? translateKnown(value) : value)
  const tt = (value?: string) => (es ? translateText(value) : value ?? '')
  const urgencyLabel = es ? translateUrgencyLabel(urgency.label) : urgency.label

  useEffect(() => {
    if (careAction && urgency.level === 'High') setCareOpen(true)
  }, [careAction, urgency.level])

  const trajectory = buildTrajectory(data)
  const sbar = showSbar || showClinical ? (es ? buildSpanishSbar(data) : buildSbar(data)) : null
  const soap = showClinical ? buildSoap(data) : null
  const sbarRows = sbar
    ? [
        { key: 'S', label: ui.situation, value: sbar.situation },
        { key: 'B', label: ui.background, value: sbar.background },
        { key: 'A', label: ui.assessment, value: sbar.assessment },
        { key: 'R', label: ui.request, value: sbar.request },
      ]
    : []
  const soapRows = soap
    ? [
        { key: 'S', value: soap.subjective },
        { key: 'O', value: soap.objective },
        { key: 'A', value: soap.assessment },
        { key: 'P', value: soap.plan },
      ]
    : []

  const pad = compact ? 'px-4 py-3' : 'px-5 py-4'
  const divider = 'border-t border-[#F1F5F9]'
  const triageTone =
    urgency.level === 'High'
      ? 'bg-[#FEF2F2] text-[#991B1B]'
      : urgency.level === 'Moderate'
        ? 'bg-[#FFFBEB] text-[#92400E]'
        : 'bg-[#F0FDFA] text-[#115E59]'

  return (
    <div className={cn('flex w-full flex-col items-center gap-3', examMode ? 'max-w-3xl' : 'max-w-sm', className)}>
      <div className="relative flex w-full max-w-sm flex-col overflow-hidden rounded-md border border-border bg-white">
        {/* Top Triage Bar */}
        <div className={cn('flex items-center justify-between gap-2 font-mono text-[10px] font-extrabold uppercase tracking-[0.12em] transition-colors duration-200 ease-out', compact ? 'px-4 py-1.5' : 'px-5 py-2', triageTone)}>
          <span className="flex items-center gap-1.5">
            {urgency.level === 'High' && <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />}
            {urgencyLabel}
          </span>
          <span className="tabular-nums">{data.passId}</span>
        </div>

        {/* Brand Header */}
        <div className={cn('flex items-center justify-between gap-2', compact ? 'px-4 pt-3 pb-2.5' : 'px-5 pt-3.5 pb-3')}>
          <div className="flex items-center gap-2">
            <LogoMark className="size-7 rounded" />
            <span className="text-base font-extrabold tracking-tight text-foreground">{ui.brand}</span>
          </div>
          <div className="flex items-center gap-2">
            <p className="font-mono text-[10px] tabular-nums text-muted-foreground">{stamp}</p>
            <div
              className="flex items-center overflow-hidden rounded border border-border text-[10px] font-extrabold"
              role="group"
              aria-label="Pass language"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={!es}
                className={cn('px-2 py-1 leading-none transition-colors duration-150 ease-out', !es ? 'bg-primary text-primary-foreground' : 'text-muted-foreground')}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('es')}
                aria-pressed={es}
                className={cn('border-l border-border px-2 py-1 leading-none transition-colors duration-150 ease-out', es ? 'bg-primary text-primary-foreground' : 'text-muted-foreground')}
              >
                ES
              </button>
            </div>
          </div>
        </div>
        {es && (
          <p className={cn(divider, 'px-4 py-1.5 text-[10px] font-semibold leading-snug text-muted-foreground')}>
            {ui.translatedNote}
          </p>
        )}

        {/* Plain English + Exam-Room toggles */}
        <div className={cn(divider, 'flex flex-wrap items-center gap-1.5', compact ? 'px-4 py-2' : 'px-5 py-2.5')}>
          <button
            type="button"
            onClick={() => setPlain((value) => !value)}
            aria-pressed={plain}
            className={cn(
              'inline-flex items-center gap-1 rounded border px-2 py-1 text-[10px] font-bold transition-colors duration-150 ease-out',
              plain ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-white text-muted-foreground hover:text-foreground',
            )}
          >
            <BookOpen className="size-3" aria-hidden="true" />
            {es ? 'Lenguaje claro' : 'Plain English'}
          </button>
          <button
            type="button"
            onClick={() => setExamMode((value) => !value)}
            aria-pressed={examMode}
            className={cn(
              'inline-flex items-center gap-1 rounded border px-2 py-1 text-[10px] font-bold transition-colors duration-150 ease-out',
              examMode ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-white text-muted-foreground hover:text-foreground',
            )}
          >
            <Columns2 className="size-3" aria-hidden="true" />
            {es ? 'Modo consultorio EN | ES' : 'Exam-Room EN | ES'}
          </button>
        </div>

        {/* Patient Identity */}
        {hasPatient && (
          <div className={cn(divider, 'flex items-center gap-2.5', compact ? 'px-4 py-2.5' : 'px-5 py-3')}>
            <span className="flex size-8 shrink-0 items-center justify-center rounded bg-[#F8FAFC] text-primary">
              <UserRound className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold leading-tight text-foreground">
                {data.patientName || ui.patient}
                {data.age ? <span className="font-semibold text-muted-foreground">{` · ${ui.age} ${data.age}`}</span> : null}
                {data.weight ? <span className="font-semibold text-muted-foreground">{` · ${data.weight}`}</span> : null}
              </p>
              <p className="text-[11px] font-medium text-muted-foreground">
                {data.relationship ? tr(data.relationship) : tr('Self / Teen')}
              </p>
            </div>
          </div>
        )}

        {/* Concerns */}
        <div className={cn(divider, 'flex flex-col gap-1.5', pad)}>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            {allConcerns.length > 1 ? ui.concerns(allConcerns.length) : ui.primaryIssue}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {allConcerns.slice(0, 6).map((item) => (
              <span
                key={item}
                className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-0.5 text-xs font-semibold leading-tight text-foreground"
              >
                {tr(item)}
              </span>
            ))}
            {allConcerns.length > 6 && (
              <span className="rounded border border-border bg-white px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                {ui.more(allConcerns.length - 6)}
              </span>
            )}
          </div>
        </div>

        {/* Narrative */}
        {displayDesc && (
          <div className={cn(divider, pad)}>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{ui.whatHappened}</p>
            <p className="mt-1 line-clamp-3 text-pretty text-xs font-medium leading-relaxed text-foreground">
              {tt(displayDesc)}
            </p>
          </div>
        )}

        {/* Duration & Course */}
        <div className={cn(divider, 'grid grid-cols-2 gap-3', pad)}>
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{ui.duration}</p>
            <p className="text-xs font-bold leading-snug text-foreground">{tr(data.duration)}</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{ui.pattern}</p>
            <p className="text-xs font-bold leading-snug text-foreground">
              {data.course ? tr(data.course) : ui.notSpecified}
            </p>
          </div>
        </div>

        {/* Vitals Strip */}
        {vitalsParts.length > 0 && (
          <div className={cn(divider, compact ? 'px-4 py-2.5' : 'px-5 py-3')}>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{ui.vitals}</p>
            <div
              className={cn(
                'mt-1.5 grid gap-1.5',
                vitalsParts.length >= 3 ? 'grid-cols-3' : vitalsParts.length === 2 ? 'grid-cols-2' : 'grid-cols-1',
              )}
            >
              {vitalsParts.slice(0, 6).map((part) => (
                <span
                  key={part}
                  className="truncate font-mono text-[10.5px] font-bold tabular-nums text-[#0F172A] transition-colors duration-200 ease-out"
                >
                  {part}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Safety Strip */}
        {hasSafetyStrip && (
          <div className={cn(divider, 'flex flex-wrap gap-1.5 text-[10.5px] font-semibold leading-tight', compact ? 'px-4 py-2.5' : 'px-5 py-3')}>
            {data.allergies && (
              <span className="inline-flex items-center gap-1 rounded border border-[#FCA5A5] bg-[#FEF2F2] px-2 py-0.5 font-bold text-[#991B1B]">
                <ShieldAlert className="size-3 shrink-0" aria-hidden="true" />
                {ui.allergy}: {tt(data.allergies)}
              </span>
            )}
            {data.temperature && (
              <span className="inline-flex items-center gap-1 rounded bg-[#F8FAFC] px-2 py-0.5">
                <Thermometer className="size-3 shrink-0" aria-hidden="true" />
                {data.temperature}
              </span>
            )}
            {data.medsTried && (
              <span className="inline-flex items-center gap-1 rounded bg-[#F8FAFC] px-2 py-0.5">
                <Pill className="size-3 shrink-0" aria-hidden="true" />
                {ui.medsLogged}
              </span>
            )}
            {data.redFlags && data.redFlags.length > 0 && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded px-2 py-0.5 font-bold',
                  flagged ? 'bg-[#FEF2F2] text-[#991B1B]' : 'bg-[#F8FAFC] text-foreground',
                )}
              >
                {flagged && <AlertTriangle className="size-3 shrink-0" aria-hidden="true" />}
                {ui.flags(data.redFlags.length)}
              </span>
            )}
          </div>
        )}

        {/* Parent red-flag instructions (translated with EN | ES) */}
        <div className={cn(divider, pad)}>
          <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#991B1B]">
            <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
            {ui.redFlagsAtHome}
          </p>
          <p className="mt-1 text-[11px] font-semibold leading-relaxed text-[#0F172A]">{ui.redFlagInstruction}</p>
          {data.redFlags && data.redFlags.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {data.redFlags.map((flag) => (
                <span
                  key={flag}
                  className={cn(
                    'rounded px-1.5 py-0.5 text-[10px] font-bold',
                    flagged ? 'bg-[#FEF2F2] text-[#991B1B]' : 'bg-[#F8FAFC] text-[#475569]',
                  )}
                >
                  {tr(flag)}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Priority Question */}
        <div className={cn(divider, 'flex flex-col gap-1', pad)}>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            {ui.priorityQuestion}
          </p>
          <p className="border-l-2 border-[#0F766E] pl-2.5 text-sm font-bold leading-snug text-foreground">
            {tt(data.question)}
          </p>
          {data.visitGoal && (
            <p className="text-[11px] font-semibold text-muted-foreground">{`${ui.goal}: ${tr(data.visitGoal)}`}</p>
          )}
        </div>

        {plain && (
          <div className={cn(divider, pad)}>
            <PlainEnglishPanel data={data} es={es} />
          </div>
        )}

        {/* Compact live clinical preview: sparkline + SBAR / SOAP */}
        {showClinical && sbar && soap && (
          <div className={cn(divider, 'flex flex-col gap-3', pad)}>
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                {ui.trajectoryTitle}
              </p>
              <div className="mt-1">
                <SparklineChart data={data} trend={trajectory.trend} compact />
              </div>
            </div>
            <div className={cn(divider, 'pt-2.5')}>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                {ui.sbarLabel} <span className="font-semibold normal-case tracking-normal text-[#64748B]">· {urgencyLabel}</span>
              </p>
              <div className="mt-1 flex flex-col gap-0.5">
                {sbarRows.map((row) => (
                  <p key={row.key} className="truncate text-[10.5px] font-medium leading-snug text-foreground" title={row.value}>
                    <span className="mr-1 font-mono font-extrabold text-primary">{row.key}:</span>
                    {row.value}
                  </p>
                ))}
              </div>
            </div>
            <div className={cn(divider, 'pt-2.5')}>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{ui.soapLabel}</p>
              <div className="mt-1 flex flex-col gap-0.5">
                {soapRows.map((row) => (
                  <p key={row.key} className="truncate text-[10.5px] font-medium leading-snug text-foreground" title={row.value}>
                    <span className="mr-1 font-mono font-extrabold text-primary">{row.key}:</span>
                    {row.value}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SBAR */}
        {showSbar && !showClinical && sbar && (
          <div className={cn(divider, 'flex flex-col gap-1.5', pad)}>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{ui.sbarTitle}</p>
            <div className="flex flex-col divide-y divide-[#F1F5F9]">
              {sbarRows.map((row) => (
                <p key={row.key} className="flex items-start gap-2 py-1.5 text-[10.5px] font-medium leading-snug text-foreground" title={row.label}>
                  <span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded bg-primary font-mono text-[9px] font-extrabold text-primary-foreground">
                    {row.key}
                  </span>
                  <span>{row.value}</span>
                </p>
              ))}
            </div>
            {data.pinnedQuestions && data.pinnedQuestions.length > 0 && (
              <div className="flex flex-col gap-0.5 border-t border-[#F1F5F9] pt-1.5 text-[10.5px] font-semibold leading-snug text-foreground">
                <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
                  {ui.pinnedQuestions}
                </span>
                {data.pinnedQuestions.map((q) => (
                  <span key={q}>• {tt(q)}</span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Care action */}
        {careAction && (
          <div className={cn(divider, 'flex flex-col gap-2', pad)}>
            <button
              type="button"
              onClick={() => setCareOpen((value) => !value)}
              aria-expanded={careOpen}
              className={cn(
                'flex items-center justify-between gap-2 rounded border px-3 py-2 text-left text-xs font-bold transition-colors duration-150 ease-out',
                urgency.level === 'High'
                  ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                  : 'border-border bg-white text-foreground hover:border-primary',
              )}
            >
              <span className="flex items-center gap-2">
                <Siren className="size-4 shrink-0" aria-hidden="true" />
                {careOpen ? ui.hideCare : ui.needCareNow}
              </span>
            </button>
            {careOpen && <UrgentCareCard defaultTemp={data.temperature} defaultMeds={data.medsTried} />}
          </div>
        )}

        {/* QR */}
        <div className={cn(divider, 'flex items-center gap-3.5 text-foreground', compact ? 'px-4 py-3' : 'px-5 py-4')}>
          <div
            data-qr={data.passId}
            className={cn('flex shrink-0 items-center justify-center rounded bg-[#F8FAFC]', compact ? 'size-[68px]' : 'size-[84px]')}
          >
            {shareUrl ? (
              <QRCodeSVG
                value={shareUrl}
                size={compact ? 60 : 76}
                level="L"
                bgColor="#FFFFFF"
                fgColor="#0F172A"
                title="QR code linking to standalone clinical summary page"
              />
            ) : (
              <span className={compact ? 'size-[68px]' : 'size-[84px]'} aria-hidden="true" />
            )}
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="font-mono text-[10px] font-bold leading-relaxed tracking-[0.1em] text-foreground">{ui.scan}</p>
            <p className="text-[11px] leading-snug text-muted-foreground">{ui.scanHint}</p>
          </div>
        </div>
      </div>

      {examMode && <ExamSplit data={data} />}
    </div>
  )
}
