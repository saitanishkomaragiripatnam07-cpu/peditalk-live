'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import {
  AlertTriangle,
  Check,
  Clock,
  Copy,
  Download,
  FileJson,
  Languages,
  Printer,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react'
import {
  HANDOFF_COPY,
  handoffFhirBundle,
  handoffSbarText,
  handoffSoapText,
  handoffToPassData,
  translateHandoffFreeText,
  type HandoffPayload,
} from '@/lib/handoff'
import { buildFullIntakeText, parseWeight } from '@/lib/clinical'
import { translateKnown, type Language } from '@/lib/spanish'
import { FollowUpChecklist } from './clinical-docs'
import { ModeToggle, type CareMode } from './mode-toggle'
import { ReadinessMeter } from './readiness-meter'
import { ClinicalTransition } from './clinical-transition'
import { ProfileContextBar, type ProfileContext } from './profile-context-bar'
import { ProfileGate } from './profile-gate'
import { ToolTabs } from './tool-tabs'
import { TriageRedFlagPlugin } from './plugins/triage-red-flag-plugin'
import { DosingTimerPlugin } from './plugins/dosing-timer-plugin'
import { EhrClipboardPlugin } from './plugins/ehr-clipboard-plugin'
import { TrajectoryPlugin } from './plugins/trajectory-plugin'
import { BilingualExamPlugin } from './plugins/bilingual-exam-plugin'
import { SchoolExcusePlugin } from './plugins/school-excuse-plugin'
import { profileWeightText, type FamilyProfile, type SubjectRole, type SubmittedBy, type FamilyProfileInput } from '@/lib/family-profiles'
import { SUBMITTED_BY_OPTIONS } from '@/lib/family-profiles'
import { cn } from '@/lib/utils'

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; payload: HandoffPayload; expiresAt: number; code: string }
  | { status: 'missing' }

function useCountdown(expiresAt?: number) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!expiresAt) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [expiresAt])
  if (!expiresAt) return { left: 0, expired: false, label: '' }
  const left = Math.max(0, expiresAt - now)
  const totalSec = Math.floor(left / 1000)
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60
  const label = [h > 0 ? `${h}h` : null, `${m}m`, `${s}s`].filter(Boolean).join(' ')
  return { left, expired: left <= 0, label }
}

const SECTION_LABEL = 'font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#475569]'

export function HandoffViewer({ code }: { code: string }) {
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const [lang, setLang] = useState<Language>('en')
  const [mode, setMode] = useState<CareMode>('clinician')
  const [copied, setCopied] = useState(false)
  const [copiedFull, setCopiedFull] = useState(false)
  const [profileOverride, setProfileOverride] = useState<ProfileContext | null>(null)
  const [gateOpen, setGateOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const response = await fetch(`/api/handoff/${encodeURIComponent(code)}`, { cache: 'no-store' })
        if (!response.ok) {
          if (!cancelled) setState({ status: 'missing' })
          return
        }
        const data = (await response.json()) as { code: string; expiresAt: number; payload: HandoffPayload }
        if (!cancelled) {
          setState({ status: 'ready', payload: data.payload, expiresAt: data.expiresAt, code: data.code })
        }
      } catch {
        if (!cancelled) setState({ status: 'missing' })
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [code])

  const expiresAt = state.status === 'ready' ? state.expiresAt : undefined
  const countdown = useCountdown(expiresAt)

  const payload = state.status === 'ready' ? state.payload : null
  const sbar = useMemo(() => (payload ? payload.sbar[lang] : null), [payload, lang])
  const basePassData = useMemo(() => (payload ? handoffToPassData(payload) : null), [payload])
  const passData = useMemo(() => {
    if (!basePassData) return null
    if (!profileOverride) return basePassData
    return {
      ...basePassData,
      patientName: profileOverride.name || basePassData.patientName,
      age: profileOverride.age || basePassData.age,
      weight: profileOverride.weight || basePassData.weight,
      allergies: profileOverride.allergies || basePassData.allergies,
      conditions: profileOverride.conditions || basePassData.conditions,
      submittedBy: profileOverride.submittedBy || basePassData.submittedBy,
      consentNote: profileOverride.consentNote || basePassData.consentNote,
      activeMeds: profileOverride.activeMeds || basePassData.activeMeds,
      pharmacy: profileOverride.pharmacy || basePassData.pharmacy,
      pediatrician: profileOverride.pediatrician || basePassData.pediatrician,
      subjectRole: profileOverride.role || basePassData.subjectRole,
    }
  }, [basePassData, profileOverride])

  const activeContext: ProfileContext | null = payload
    ? {
        name: profileOverride?.name || payload.patientName,
        role: profileOverride?.role || payload.subjectRole,
        age: profileOverride?.age || payload.age,
        weight: profileOverride?.weight || payload.weight,
        submittedBy: profileOverride?.submittedBy || payload.submittedBy || payload.relationship,
        consentNote: profileOverride?.consentNote || payload.consentNote,
        allergies: profileOverride?.allergies || payload.allergies,
        conditions: profileOverride?.conditions || payload.conditions,
        activeMeds: profileOverride?.activeMeds || payload.activeMeds,
        pharmacy: profileOverride?.pharmacy || payload.pharmacy,
        pediatrician: profileOverride?.pediatrician || payload.pediatrician,
      }
    : null

  const gateDraft: Partial<FamilyProfileInput> | null = payload
    ? {
        name: activeContext?.name || payload.patientName,
        role: (activeContext?.role || 'child') as SubjectRole,
        age: activeContext?.age || payload.age || '',
        weightLbs: String(parseWeight(activeContext?.weight || payload.weight).lbs ?? ''),
        allergies: activeContext?.allergies || payload.allergies || '',
        conditions: activeContext?.conditions || payload.conditions || '',
        activeMeds: activeContext?.activeMeds || payload.activeMeds || '',
        pharmacy: activeContext?.pharmacy || payload.pharmacy || '',
        pediatrician: activeContext?.pediatrician || payload.pediatrician || '',
        ...(SUBMITTED_BY_OPTIONS.includes(activeContext?.submittedBy as SubmittedBy)
          ? { submittedBy: activeContext?.submittedBy as SubmittedBy }
          : {}),
        ...(activeContext?.consentNote ? { consentNote: activeContext.consentNote } : {}),
      }
    : null

  const fullIntakeText = useMemo(() => (passData ? buildFullIntakeText(passData) : ''), [passData])

  const copyFullIntake = useCallback(async () => {
    if (!fullIntakeText) return
    try {
      await navigator.clipboard.writeText(fullIntakeText)
      setCopiedFull(true)
      window.setTimeout(() => setCopiedFull(false), 2000)
    } catch {
      setCopiedFull(false)
    }
  }, [fullIntakeText])

  const copyChart = useCallback(async () => {
    if (!payload) return
    try {
      await navigator.clipboard.writeText(
        `${handoffSbarText(payload, lang)}\n\n${handoffSoapText(payload)}`,
      )
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }, [payload, lang])

  const handleProfileConfirm = (family: FamilyProfile) => {
    setProfileOverride({
      name: family.name,
      role: family.role,
      age: family.age,
      weight: profileWeightText(family) || activeContext?.weight || '',
      submittedBy: family.submittedBy,
      consentNote: family.consentNote,
      allergies: family.allergies,
      conditions: family.conditions,
      activeMeds: family.activeMeds,
      pharmacy: family.pharmacy,
      pediatrician: family.pediatrician,
    })
    setGateOpen(false)
  }

  const exportFhir = useCallback(() => {
    if (!payload) return
    const bundle = handoffFhirBundle(payload)
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `peditalk-handoff-${payload.passId.toLowerCase()}-fhir.json`
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }, [payload])

  const t = HANDOFF_COPY[lang]
  const tr = (value: string) => (lang === 'es' ? translateKnown(value) : value)
  const tt = (value: string) => translateHandoffFreeText(value, lang)

  if (state.status === 'loading') {
    return (
      <main className="min-h-screen bg-white text-foreground">
        <ClinicalTransition
          active
          title="Opening handoff record"
          steps={['Verifying handoff code', 'Loading intake summary', 'Formatting SBAR/SOAP']}
        />
      </main>
    )
  }

  if (state.status === 'missing' || countdown.expired) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-6 text-center text-foreground">
        <span className="flex size-12 items-center justify-center rounded-md border border-border bg-[#F8FAFC] text-muted-foreground">
          <Clock className="size-6" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-extrabold tracking-tight">{countdown.expired ? t.expired : t.notFound}</h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{t.disclaimer}</p>
        <a
          href="/"
          className="mt-2 flex h-10 items-center rounded-md bg-primary px-5 text-sm font-bold text-primary-foreground"
        >
          {t.back}
        </a>
      </main>
    )
  }

  const data = state.payload
  const urgent = data.urgency.level === 'High'
  const moderate = data.urgency.level === 'Moderate'
  const siteUrl = typeof window !== 'undefined' ? window.location.href : ''
  const sbarRows = sbar
    ? [
        { key: 'S', label: t.situation, value: sbar.situation },
        { key: 'B', label: t.background, value: sbar.background },
        { key: 'A', label: t.assessment, value: sbar.assessment },
        { key: 'R', label: t.request, value: sbar.request },
      ]
    : []
  const generatedLabel = new Date(data.generatedAt).toLocaleString(lang === 'es' ? 'es-US' : 'en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })

  return (
    <div className="handoff-print-root min-h-screen bg-[#F8FAFC] text-foreground">
      {/* Expiry bar (screen only) */}
      <div className="handoff-no-print border-b border-border bg-white px-4 py-2.5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="flex items-center gap-2 text-foreground">
            <Clock className="size-4 text-primary" aria-hidden="true" />
            {t.expires} <span className="tabular-nums">{countdown.label}</span>
            <span className="hidden font-mono font-semibold tabular-nums text-muted-foreground sm:inline">· {data.passId}</span>
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{t.badge}</span>
        </div>
      </div>

      {/* Print-only clinical header */}
      <div className="hidden border-b border-[#0F172A] pb-2 print:block">
        <p className="text-sm font-extrabold text-[#0F172A]">PediTalk Clinical Handoff / Intake Summary</p>
        <p className="font-mono text-[10px] text-[#475569]">
          Handoff Code: {data.passId} · Generated: {generatedLabel}
        </p>
      </div>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-5 sm:px-6 lg:py-7">
        {/* Header */}
        <header className="flex flex-col gap-4 rounded-md border border-border bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Stethoscope className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
                  PediTalk Clinic Handoff
                </p>
                <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  {activeContext?.name || data.patientName}
                </h1>
                <p className="text-sm font-semibold text-muted-foreground">
                  {[
                    (activeContext?.age || data.age)
                      ? `${lang === 'es' ? 'Edad' : 'Age'} ${activeContext?.age || data.age}`
                      : null,
                    activeContext?.weight || data.weight || null,
                    tr(data.relationship),
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
            </div>

            <div className="handoff-no-print flex flex-wrap items-center gap-2">
              <ModeToggle mode={mode} onChange={setMode} />
              <div
                className="flex items-center overflow-hidden rounded-md border border-border bg-white text-xs font-bold"
                role="group"
                aria-label="Handoff language"
              >
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  aria-pressed={lang === 'en'}
                  className={cn('px-3 py-2', lang === 'en' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground')}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('es')}
                  aria-pressed={lang === 'es'}
                  className={cn('border-l border-border px-3 py-2', lang === 'es' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground')}
                >
                  ES
                </button>
              </div>
              <button
                type="button"
                onClick={copyChart}
                className="flex h-9 items-center gap-1.5 rounded-md bg-primary px-3.5 text-xs font-bold text-primary-foreground hover:bg-[#115E59]"
              >
                {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                {copied ? t.copied : t.copy}
              </button>
              <button
                type="button"
                onClick={copyFullIntake}
                className="flex h-9 items-center gap-1.5 rounded-md border border-border bg-white px-3.5 text-xs font-bold text-foreground hover:border-primary"
              >
                {copiedFull ? <Check className="size-4 text-primary" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                {copiedFull ? t.copiedFull : t.copyFull}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex h-9 items-center gap-1.5 rounded-md border border-border bg-white px-3.5 text-xs font-bold text-foreground hover:border-primary"
              >
                <Printer className="size-4" aria-hidden="true" />
                {t.print}
              </button>
              <button
                type="button"
                onClick={exportFhir}
                className="flex h-9 items-center gap-1.5 rounded-md border border-border bg-white px-3.5 text-xs font-bold text-foreground hover:border-primary"
              >
                <FileJson className="size-4" aria-hidden="true" />
                {t.exportFhir}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-[#F8FAFC] px-4 py-3">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider',
                  urgent
                    ? 'border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]'
                    : moderate
                      ? 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]'
                      : 'border-[#99F6E4] bg-[#F0FDFA] text-[#115E59]',
                )}
              >
                {urgent && <AlertTriangle className="size-3.5" aria-hidden="true" />}
                {tr(data.urgency.label)}
              </span>
              <span className="text-xs font-bold text-muted-foreground">{t.urgency}</span>
            </div>
            <p className="max-w-xl text-xs font-semibold leading-snug text-foreground">{tt(data.urgency.hint)}</p>
          </div>
        </header>

        {/* Triage & red-flag engine banner */}
        {passData && <TriageRedFlagPlugin data={passData} lang={lang} />}

        {/* Boundary notice */}
        <div className="print-avoid-break flex items-start gap-2.5 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 text-xs font-semibold leading-relaxed text-foreground">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-[#475569]" aria-hidden="true" />
          <p>{t.disclaimer}</p>
        </div>

        {/* Active profile context bar + switch / edit role */}
        <ProfileContextBar profile={activeContext} onSwitch={() => setGateOpen(true)} />

        {mode === 'clinician' ? (
        <div className="grid gap-4 lg:grid-cols-[1.55fr_0.85fr]">
          <div className="flex flex-col gap-4">
            {passData && <ReadinessMeter data={passData} />}
            {/* Chief complaint */}
            <section className="rounded-md border border-border bg-white p-5 sm:p-6">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">{t.chiefComplaint}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {data.concerns.map((item) => (
                  <span key={item} className="rounded bg-[#F8FAFC] px-2 py-0.5 text-sm font-semibold text-foreground">
                    {tr(item)}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-pretty text-sm leading-relaxed text-foreground">
                {data.description ? tt(data.description) : t.none}
              </p>
              <dl className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-3">
                <div>
                  <dt className={SECTION_LABEL}>{t.onset}</dt>
                  <dd className="mt-1 text-sm font-bold text-foreground">
                    {tr(data.duration) || t.none}
                    {data.course ? <span className="block text-xs font-semibold text-muted-foreground">{tr(data.course)}</span> : null}
                  </dd>
                </div>
                <div>
                  <dt className={SECTION_LABEL}>{t.temp}</dt>
                  <dd className="mt-1 text-sm font-bold tabular-nums text-foreground">{data.temperature || t.none}</dd>
                </div>
                <div>
                  <dt className={SECTION_LABEL}>{t.vitals}</dt>
                  <dd className="mt-1 text-sm font-semibold text-foreground">{data.vitals ? tt(data.vitals) : t.none}</dd>
                </div>
              </dl>
            </section>

            {/* SBAR */}
            <section className="rounded-md border border-border bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">{t.sbar}</p>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {t.generated} {generatedLabel}
                </span>
              </div>
              <div className="mt-3 flex flex-col gap-2">
                {sbarRows.map((row) => (
                  <div key={row.key} className="flex items-start gap-3 rounded-md border border-border bg-[#F8FAFC] p-3">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded bg-primary font-mono text-[11px] font-bold text-primary-foreground">
                      {row.key}
                    </span>
                    <div>
                      <p className={SECTION_LABEL}>{row.label}</p>
                      <p className="mt-0.5 text-pretty text-sm font-semibold leading-relaxed text-foreground">{row.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Deep clinical drawers tucked into tabs */}
            {passData && (
              <ToolTabs
                label="Handoff clinical tools"
                defaultId="sbar-soap"
                tabs={[
                  { id: 'sbar-soap', label: 'SBAR / SOAP', content: <EhrClipboardPlugin data={passData} /> },
                  { id: 'trajectory', label: 'Trajectory', content: <TrajectoryPlugin data={passData} /> },
                  { id: 'dosing', label: 'Dosing', content: <DosingTimerPlugin data={passData} /> },
                  {
                    id: 'school',
                    label: 'School note',
                    content: <SchoolExcusePlugin data={passData} handoffCode={data.passId} />,
                  },
                  { id: 'bilingual', label: 'EN | ES', content: <BilingualExamPlugin data={passData} defaultLang={lang} /> },
                  {
                    id: 'follow-up',
                    label: 'Follow-up',
                    content: <FollowUpChecklist data={passData} storageKey={`handoff-${data.passId}`} />,
                  },
                ]}
              />
            )}
          </div>

          <div className="flex flex-col gap-4">
            {/* Safety / meds / allergies */}
            <section className="rounded-md border border-border bg-white p-5 sm:p-6">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">{t.safety}</p>
              <dl className="mt-3 flex flex-col gap-2.5 text-sm">
                <div
                  className={cn(
                    'rounded-md p-3',
                    data.allergies ? 'bg-[#FEF2F2] text-[#7F1D1D]' : 'bg-[#F8FAFC]',
                  )}
                >
                  <dt className={SECTION_LABEL}>{t.allergies}</dt>
                  <dd className="mt-0.5 font-bold">
                    {data.allergies ? tt(data.allergies) : lang === 'es' ? 'Ninguna reportada' : 'None reported'}
                  </dd>
                </div>
                <div className="rounded-md bg-[#F8FAFC] p-3">
                  <dt className={SECTION_LABEL}>{t.meds}</dt>
                  <dd className="mt-0.5 font-semibold">{data.medsTried ? tt(data.medsTried) : t.none}</dd>
                </div>
                <div className="rounded-md bg-[#F8FAFC] p-3">
                  <dt className={SECTION_LABEL}>{t.conditions}</dt>
                  <dd className="mt-0.5 font-semibold">{data.conditions ? tt(data.conditions) : t.none}</dd>
                </div>
                <div
                  className={cn(
                    'rounded-md p-3',
                    data.highRiskFlag ? 'bg-[#FEF2F2]' : 'bg-[#F8FAFC]',
                  )}
                >
                  <dt className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#475569]">
                    {t.redFlags}
                    {data.highRiskFlag && <AlertTriangle className="size-3.5 text-[#B91C1C]" aria-hidden="true" />}
                  </dt>
                  {data.redFlags.length > 0 ? (
                    <dd className="mt-1.5 flex flex-wrap gap-1.5">
                      {data.redFlags.map((flag) => (
                        <span key={flag} className="rounded bg-white px-2 py-0.5 text-xs font-semibold text-foreground">
                          ✓ {tr(flag)}
                        </span>
                      ))}
                    </dd>
                  ) : (
                    <dd className="mt-1 text-xs font-semibold text-muted-foreground">{t.noFlags}</dd>
                  )}
                </div>
              </dl>
            </section>

            {/* Questions */}
            <section className="rounded-md border border-primary/40 bg-[#F0FDFA] p-5 sm:p-6">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">{t.questions}</p>
              <p className="mt-2 text-base font-bold leading-snug text-foreground">“{tt(data.question)}”</p>
              {data.extraQuestion && <p className="mt-2 text-sm font-semibold text-foreground">“{tt(data.extraQuestion)}”</p>}
              {data.pinnedQuestions.length > 0 && (
                <ul className="mt-2 flex flex-col gap-1 text-sm font-semibold text-foreground">
                  {data.pinnedQuestions.map((q) => (
                    <li key={q}>• {tt(q)}</li>
                  ))}
                </ul>
              )}
              {data.visitGoal && (
                <p className="mt-2 text-xs font-bold text-primary">
                  {lang === 'es' ? 'Meta' : 'Goal'}: {tr(data.visitGoal)}
                </p>
              )}
            </section>

            {/* Photos */}
            {data.photos.length > 0 && (
              <section className="rounded-md border border-border bg-white p-5 sm:p-6">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">{t.photos}</p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {data.photos.map((photo, i) => (
                    <figure key={`${photo.takenAt}-${i}`} className="overflow-hidden rounded-md border border-border bg-[#F8FAFC]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo.dataUrl} alt={`${photo.label} — ${photo.takenAt}`} className="aspect-square w-full object-cover" />
                      <figcaption className="px-2.5 py-2 text-[11px] font-bold leading-snug text-foreground">
                        {photo.label}
                        <span className="block font-mono text-[10px] font-semibold tabular-nums text-muted-foreground">{photo.takenAt}</span>
                        {photo.note && <span className="block font-medium text-muted-foreground">{tt(photo.note)}</span>}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            )}

            {/* QR + boundary */}
            <section className="handoff-no-print flex items-center gap-3 rounded-md border border-border bg-white p-4">
              {siteUrl && (
                <div className="shrink-0 rounded-md border border-border bg-white p-1.5">
                  <QRCodeSVG value={siteUrl} size={72} level="L" bgColor="#FFFFFF" fgColor="#0F172A" />
                </div>
              )}
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t.badge}</p>
                <p className="mt-1 text-xs font-semibold leading-snug text-foreground">
                  {t.expires} <span className="tabular-nums">{countdown.label}</span>
                </p>
                <p className="mt-1 text-[10px] leading-snug text-muted-foreground">
                  {lang === 'es'
                    ? 'Sin cuenta ni licencia. El enlace es temporal y se puede revocar.'
                    : 'No staff account or per-seat license needed. This link is temporary and can be revoked by the family.'}
                </p>
              </div>
            </section>
          </div>
        </div>
        ) : passData ? (
          <div className="grid gap-4 lg:grid-cols-[1.55fr_0.85fr]">
            <div className="flex flex-col gap-4">
              <ReadinessMeter data={passData} />
              <section className="rounded-md border border-border bg-white p-5 sm:p-6">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">{t.parentSummary}</p>
                <p className="mt-1 text-xs font-semibold text-muted-foreground">{t.parentIntro}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {data.concerns.map((item) => (
                    <span key={item} className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-0.5 text-sm font-semibold text-foreground">
                      {tr(item)}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-pretty text-sm leading-relaxed text-foreground">
                  {data.description ? tt(data.description) : t.none}
                </p>
                <dl className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-3">
                  <div>
                    <dt className={SECTION_LABEL}>{t.onset}</dt>
                    <dd className="mt-1 text-sm font-bold text-foreground">
                      {tr(data.duration) || t.none}
                      {data.course ? <span className="block text-xs font-semibold text-muted-foreground">{tr(data.course)}</span> : null}
                    </dd>
                  </div>
                  <div>
                    <dt className={SECTION_LABEL}>{t.temp}</dt>
                    <dd className="mt-1 text-sm font-bold tabular-nums text-foreground">{data.temperature || t.none}</dd>
                  </div>
                  <div>
                    <dt className={SECTION_LABEL}>{t.vitals}</dt>
                    <dd className="mt-1 text-sm font-semibold text-foreground">{data.vitals ? tt(data.vitals) : t.none}</dd>
                  </div>
                </dl>
              </section>

              <section
                role="note"
                className="print-avoid-break rounded-md border border-l-4 border-[#FCA5A5] border-l-[#B91C1C] bg-[#FEF2F2] p-5 text-[#7F1D1D] sm:p-6"
              >
                <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em]">
                  <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
                  {t.redFlagsAtHome}
                </p>
                <p className="mt-1.5 text-sm font-semibold leading-relaxed">{t.redFlagInstruction}</p>
                {data.redFlags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {data.redFlags.map((flag) => (
                      <span key={flag} className="rounded bg-white px-2 py-0.5 text-xs font-bold text-[#991B1B]">
                        ✓ {tr(flag)}
                      </span>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-md border border-primary/40 bg-[#F0FDFA] p-5 sm:p-6">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">{t.questions}</p>
                <p className="mt-2 text-base font-bold leading-snug text-foreground">“{tt(data.question)}”</p>
                {data.extraQuestion && <p className="mt-2 text-sm font-semibold text-foreground">“{tt(data.extraQuestion)}”</p>}
                {data.pinnedQuestions.length > 0 && (
                  <ul className="mt-2 flex flex-col gap-1 text-sm font-semibold text-foreground">
                    {data.pinnedQuestions.map((q) => (
                      <li key={q}>• {tt(q)}</li>
                    ))}
                  </ul>
                )}
                {data.visitGoal && (
                  <p className="mt-2 text-xs font-bold text-primary">
                    {lang === 'es' ? 'Meta' : 'Goal'}: {tr(data.visitGoal)}
                  </p>
                )}
              </section>

              <ToolTabs
                label="Parent clinical tools"
                defaultId="trajectory"
                tabs={[
                  { id: 'trajectory', label: 'Trajectory', content: <TrajectoryPlugin data={passData} /> },
                  { id: 'dosing', label: 'Dosing', content: <DosingTimerPlugin data={passData} /> },
                  {
                    id: 'school',
                    label: 'School note',
                    content: <SchoolExcusePlugin data={passData} handoffCode={data.passId} />,
                  },
                  { id: 'bilingual', label: 'EN | ES', content: <BilingualExamPlugin data={passData} defaultLang={lang} /> },
                ]}
              />
            </div>

            <div className="flex flex-col gap-4">
              <FollowUpChecklist data={passData} storageKey={`handoff-${data.passId}`} />
            </div>
          </div>
        ) : null}

        <ProfileGate
          open={gateOpen}
          onClose={() => setGateOpen(false)}
          initialProfile={null}
          initialDraft={gateDraft}
          intentLabel="Switch profile / edit role for this handoff context"
          confirmLabel="Confirm & update profile context"
          onConfirm={handleProfileConfirm}
        />

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-[11px] leading-relaxed text-muted-foreground">
          <p className="max-w-3xl">
            <strong className="font-bold text-foreground">PediTalk</strong> · {t.disclaimer}
          </p>
          <a href="/" className="handoff-no-print font-bold text-primary underline-offset-2 hover:underline">
            {t.back}
          </a>
        </footer>
      </main>
      <span className="sr-only">
        <Languages className="size-3" aria-hidden="true" />
        <Download className="size-3" aria-hidden="true" />
      </span>
    </div>
  )
}
