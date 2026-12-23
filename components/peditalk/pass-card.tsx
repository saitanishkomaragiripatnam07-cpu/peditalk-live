'use client'

import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { AlertTriangle, BookOpen, Columns2, Pill, ShieldAlert, Siren, Thermometer, UserRound } from 'lucide-react'
import { LogoMark } from './logo'
import { getAllConcerns, hasHighRiskFlag, type PassData } from '@/lib/pass-types'
import { buildShareUrl, getUrgencyMeta, useOrigin } from '@/lib/share-link'
import { buildSbar } from '@/lib/clinical'
import {
  UI,
  buildSpanishSbar,
  translateKnown,
  translateText,
  translateUrgencyLabel,
  type Language,
} from '@/lib/spanish'
import { UrgentCareCard } from './urgent-care-card'
import { cn } from '@/lib/utils'

export type Relationship = 'Self / Teen' | 'Child' | 'Family Member'
export type { PassData } from '@/lib/pass-types'

function PlainEnglishPanel({ data, es }: { data: PassData; es: boolean }) {
  const urgency = getUrgencyMeta(data.severity, data.redFlags)
  const tempMatch = data.temperature?.match(/(\d+(?:\.\d+)?)/)
  const tempValue = tempMatch ? Number(tempMatch[1]) : null
  const isFever = tempValue !== null && tempValue >= 100.4
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-primary-foreground/95 p-3.5 text-left text-foreground">
      <p className="flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase tracking-[0.16em] text-primary">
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
      <div className="rounded-xl bg-background p-2.5 ring-1 ring-border">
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
    <div className="rounded-[1.6rem] border border-border bg-card p-3.5 shadow-sm">
      <p className="mb-2 text-center font-mono text-[10px] font-extrabold uppercase tracking-[0.18em] text-primary">
        Exam-Room Mode · English | Español
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {cols.map(({ lang, label, sbar }) => {
          const es = lang === 'es'
          const tr = (value: string) => (es ? translateKnown(value) : value)
          const tt = (value?: string) => (es ? translateText(value) : value ?? '')
          return (
            <div
              key={lang}
              lang={lang}
              className={cn(
                'flex flex-col gap-2 rounded-2xl p-3 text-left',
                es ? 'bg-primary/8 ring-1 ring-primary/25' : 'bg-secondary/40 ring-1 ring-border',
              )}
            >
              <p className="font-mono text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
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
              <div className="rounded-xl bg-coral/15 p-2 ring-1 ring-coral/35">
                <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-[#C2410C]">
                  {rowLabel(lang, 'question')}
                </p>
                <p className="mt-0.5 text-xs font-extrabold leading-snug">{tt(data.question)}</p>
              </div>
              <div>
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
  careAction = false,
  initialExamMode = false,
}: {
  data: PassData
  className?: string
  notchClassName?: string
  showSbar?: boolean
  careAction?: boolean
  initialExamMode?: boolean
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

  const es = lang === 'es'
  const ui = UI[lang]
  const tr = (value: string) => (es ? translateKnown(value) : value)
  const tt = (value?: string) => (es ? translateText(value) : value ?? '')
  const urgencyLabel = es ? translateUrgencyLabel(urgency.label) : urgency.label

  useEffect(() => {
    if (careAction && urgency.level === 'High') setCareOpen(true)
  }, [careAction, urgency.level])

  const sbar = showSbar ? (es ? buildSpanishSbar(data) : buildSbar(data)) : null
  const sbarRows = sbar
    ? [
        { key: 'S', label: ui.situation, value: sbar.situation },
        { key: 'B', label: ui.background, value: sbar.background },
        { key: 'A', label: ui.assessment, value: sbar.assessment },
        { key: 'R', label: ui.request, value: sbar.request },
      ]
    : []

  return (
    <div className={cn('flex w-full flex-col items-center gap-3', examMode ? 'max-w-3xl' : 'max-w-sm', className)}>
      <div className="relative flex w-full max-w-sm flex-col overflow-hidden rounded-[1.85rem] bg-primary text-primary-foreground shadow-2xl shadow-primary/30">
        {/* Top Color-Coded Urgency Triage Bar */}
        <div
          className={cn(
            'flex items-center justify-between gap-2 px-5 py-2.5 font-mono text-[10px] font-extrabold uppercase tracking-[0.16em]',
            urgency.level === 'High'
              ? 'bg-red-600 text-white'
              : urgency.level === 'Moderate'
                ? 'bg-amber-400 text-foreground'
                : 'bg-emerald-900/55 text-primary-foreground',
          )}
        >
          <span className="flex items-center gap-1.5">
            {urgency.level === 'High' ? (
              <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <span
                className={cn(
                  'size-2 rounded-full',
                  urgency.level === 'Moderate' ? 'bg-amber-950' : 'bg-emerald-300',
                )}
                aria-hidden="true"
              />
            )}
            {urgencyLabel}
          </span>
          <span className="tracking-wide opacity-90">{data.passId}</span>
        </div>

        {/* Wallet Brand Header */}
        <div className="flex items-center justify-between gap-2 px-6 pt-4">
          <div className="flex items-center gap-2">
            <LogoMark className="size-7 rounded-lg ring-1 ring-primary-foreground/30" />
            <span className="text-base font-extrabold tracking-tight">{ui.brand}</span>
          </div>
          <div className="flex items-center gap-2">
            <p className="font-mono text-[10px] opacity-85">{stamp}</p>
            <div
              className="flex items-center overflow-hidden rounded-full text-[10px] font-extrabold ring-1 ring-primary-foreground/35"
              role="group"
              aria-label="Pass language"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={!es}
                className={cn(
                  'px-2 py-1 leading-none transition-colors',
                  !es ? 'bg-primary-foreground text-primary' : 'text-primary-foreground/85 hover:bg-primary-foreground/15',
                )}
              >
                EN
              </button>
              <span className="text-primary-foreground/40" aria-hidden="true">
                |
              </span>
              <button
                type="button"
                onClick={() => setLang('es')}
                aria-pressed={es}
                className={cn(
                  'px-2 py-1 leading-none transition-colors',
                  es ? 'bg-primary-foreground text-primary' : 'text-primary-foreground/85 hover:bg-primary-foreground/15',
                )}
              >
                ES
              </button>
            </div>
          </div>
        </div>
        {es && (
          <p className="px-6 pt-1 text-[10px] font-semibold leading-snug text-primary-foreground/75">
            {ui.translatedNote}
          </p>
        )}

        {/* Plain English + Exam-Room toggles */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 px-6">
          <button
            type="button"
            onClick={() => setPlain((value) => !value)}
            aria-pressed={plain}
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold ring-1 transition-colors',
              plain
                ? 'bg-primary-foreground text-primary ring-primary-foreground'
                : 'bg-primary-foreground/15 text-primary-foreground ring-primary-foreground/30 hover:bg-primary-foreground/25',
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
              'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold ring-1 transition-colors',
              examMode
                ? 'bg-coral text-coral-foreground ring-coral'
                : 'bg-primary-foreground/15 text-primary-foreground ring-primary-foreground/30 hover:bg-primary-foreground/25',
            )}
          >
            <Columns2 className="size-3" aria-hidden="true" />
            {es ? 'Modo consultorio EN | ES' : 'Exam-Room EN | ES'}
          </button>
        </div>

        {/* Patient Identity Strip */}
        {hasPatient && (
          <div className="mx-6 mt-3.5 flex items-center gap-2.5 rounded-2xl bg-primary-foreground/14 px-3.5 py-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary-foreground/20">
              <UserRound className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold leading-tight">
                {data.patientName || ui.patient}
                {data.age ? <span className="font-semibold opacity-90">{` · ${ui.age} ${data.age}`}</span> : null}
                {data.weight ? <span className="font-semibold opacity-80">{` · ${data.weight}`}</span> : null}
              </p>
              <p className="text-[11px] font-medium opacity-80">
                {data.relationship ? tr(data.relationship) : tr('Self / Teen')}
              </p>
            </div>
          </div>
        )}

        {/* All Selected & Custom Concerns */}
        <div className="flex flex-col gap-2 px-6 pt-4">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] opacity-80">
            {allConcerns.length > 1 ? ui.concerns(allConcerns.length) : ui.primaryIssue}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {allConcerns.slice(0, 6).map((item) => (
              <span
                key={item}
                className="rounded-lg bg-primary-foreground/20 px-2.5 py-1 text-xs font-bold leading-none text-primary-foreground"
              >
                {tr(item)}
              </span>
            ))}
            {allConcerns.length > 6 && (
              <span className="rounded-lg bg-primary-foreground/15 px-2.5 py-1 text-xs font-bold leading-none opacity-85">
                {ui.more(allConcerns.length - 6)}
              </span>
            )}
          </div>
        </div>

        {/* Narrative */}
        {displayDesc && (
          <div className="px-6 pt-3">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] opacity-75">{ui.whatHappened}</p>
            <p className="mt-1 line-clamp-3 text-pretty text-xs font-medium leading-relaxed opacity-95">
              {tt(displayDesc)}
            </p>
          </div>
        )}

        {/* Duration & Course */}
        <div className="grid grid-cols-2 gap-3 px-6 pt-4">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] opacity-75">{ui.duration}</p>
            <p className="text-xs font-extrabold leading-snug">{tr(data.duration)}</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] opacity-75">{ui.pattern}</p>
            <p className="text-xs font-extrabold leading-snug">
              {data.course ? tr(data.course) : ui.notSpecified}
            </p>
          </div>
        </div>

        {/* Compact Clinical Safety Strip */}
        {hasSafetyStrip && (
          <div className="mx-6 mt-3.5 flex flex-wrap gap-1.5 rounded-xl bg-foreground/20 p-2.5 text-[10.5px] font-semibold leading-tight">
            {data.allergies && (
              <span className="inline-flex items-center gap-1 rounded-md bg-red-600 px-2 py-0.5 font-bold text-white">
                <ShieldAlert className="size-3 shrink-0" aria-hidden="true" />
                {ui.allergy}: {tt(data.allergies)}
              </span>
            )}
            {data.temperature && (
              <span className="inline-flex items-center gap-1 rounded-md bg-primary-foreground/20 px-2 py-0.5">
                <Thermometer className="size-3 shrink-0" aria-hidden="true" />
                {data.temperature}
              </span>
            )}
            {data.medsTried && (
              <span className="inline-flex items-center gap-1 rounded-md bg-primary-foreground/20 px-2 py-0.5">
                <Pill className="size-3 shrink-0" aria-hidden="true" />
                {ui.medsLogged}
              </span>
            )}
            {data.redFlags && data.redFlags.length > 0 && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-bold',
                  flagged ? 'bg-red-500 text-white' : 'bg-primary-foreground/20',
                )}
              >
                {flagged && <AlertTriangle className="size-3 shrink-0" aria-hidden="true" />}
                {ui.flags(data.redFlags.length)}
              </span>
            )}
          </div>
        )}

        {/* Ticket Cutout Divider */}
        <div className="relative mt-4 flex items-center" aria-hidden="true">
          <span className={cn('-ml-3 size-6 rounded-full', notchClassName)} />
          <span className="mx-2 flex-1 border-t-2 border-dashed border-primary-foreground/30" />
          <span className={cn('-mr-3 size-6 rounded-full', notchClassName)} />
        </div>

        {/* Priority Question */}
        <div className="flex flex-col gap-1.5 px-6 pt-3">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] opacity-80">
            {ui.priorityQuestion}
          </p>
          <p className="text-pretty rounded-2xl bg-coral px-3.5 py-2.5 text-sm font-bold leading-snug text-coral-foreground shadow-sm">
            {tt(data.question)}
          </p>
          {data.visitGoal && (
            <p className="text-[11px] font-semibold opacity-85">{`${ui.goal}: ${tr(data.visitGoal)}`}</p>
          )}
        </div>

        {/* Plain English explanation */}
        {plain && (
          <div className="px-5 pt-3">
            <PlainEnglishPanel data={data} es={es} />
          </div>
        )}

        {/* Doctor-ready 30-second SBAR script */}
        {showSbar && sbar && (
          <div className="mt-4 flex flex-col gap-1.5 px-6">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] opacity-80">{ui.sbarTitle}</p>
            <div className="flex flex-col gap-1 rounded-2xl bg-foreground/20 p-2.5">
              {sbarRows.map((row) => (
                <p key={row.key} className="text-[10.5px] font-medium leading-snug" title={row.label}>
                  <span className="mr-1.5 inline-flex size-4 items-center justify-center rounded bg-coral align-middle font-mono text-[9px] font-extrabold text-coral-foreground">
                    {row.key}
                  </span>
                  <span className="line-clamp-2 align-middle">{row.value}</span>
                </p>
              ))}
            </div>
            {data.vitals && (
              <p className="text-[10.5px] font-semibold leading-snug opacity-90">
                <span className="font-mono text-[9px] font-bold uppercase tracking-widest opacity-80">
                  {`${ui.vitals}: `}
                </span>
                {tt(data.vitals)}
              </p>
            )}
            {data.pinnedQuestions && data.pinnedQuestions.length > 0 && (
              <div className="flex flex-col gap-0.5 text-[10.5px] font-semibold leading-snug opacity-90">
                <span className="font-mono text-[9px] font-bold uppercase tracking-widest opacity-80">
                  {ui.pinnedQuestions}
                </span>
                {data.pinnedQuestions.map((q) => (
                  <span key={q}>• {tt(q)}</span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Location-aware care action */}
        {careAction && (
          <div className="mt-4 flex flex-col gap-2 px-6">
            <button
              type="button"
              onClick={() => setCareOpen((value) => !value)}
              aria-expanded={careOpen}
              className={cn(
                'flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-left text-xs font-extrabold transition-colors',
                urgency.level === 'High'
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-primary-foreground/15 text-primary-foreground ring-1 ring-primary-foreground/25 hover:bg-primary-foreground/20',
              )}
            >
              <span className="flex items-center gap-2">
                <Siren className="size-4 shrink-0" aria-hidden="true" />
                {careOpen ? ui.hideCare : ui.needCareNow}
              </span>
              <span className="font-mono text-[9px] uppercase tracking-widest opacity-85">
                {es ? 'Acción rápida' : 'Quick action'}
              </span>
            </button>
            {careOpen && <UrgentCareCard defaultTemp={data.temperature} defaultMeds={data.medsTried} />}
          </div>
        )}

        {/* Scannable QR Code */}
        <div className="m-5 mt-4 flex items-center gap-3.5 rounded-2xl bg-primary-foreground p-3 text-foreground">
          <div data-qr={data.passId} className="flex size-[84px] shrink-0 items-center justify-center">
            {shareUrl ? (
              <QRCodeSVG
                value={shareUrl}
                size={84}
                level="L"
                bgColor="#FAF8F5"
                fgColor="#111827"
                title="QR code linking to standalone clinical summary page"
              />
            ) : (
              <span className="size-[84px] rounded-lg bg-secondary" aria-hidden="true" />
            )}
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="font-mono text-[10px] font-bold leading-relaxed tracking-[0.16em]">{ui.scan}</p>
            <p className="text-[11px] leading-snug text-muted-foreground">{ui.scanHint}</p>
          </div>
        </div>
      </div>

      {examMode && <ExamSplit data={data} />}
    </div>
  )
}
