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
  translateHandoffFreeText,
  type HandoffPayload,
} from '@/lib/handoff'
import { translateKnown, type Language } from '@/lib/spanish'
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

export function HandoffViewer({ code }: { code: string }) {
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const [lang, setLang] = useState<Language>('en')
  const [copied, setCopied] = useState(false)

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

  const copyChart = useCallback(async () => {
    if (!payload) return
    try {
      await navigator.clipboard.writeText(handoffSbarText(payload, lang))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }, [payload, lang])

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
      <main className="flex min-h-screen items-center justify-center bg-[#FAF8F5] p-6 text-[#111827]">
        <p className="font-mono text-sm font-bold uppercase tracking-widest text-[#5B6170]">Loading handoff…</p>
      </main>
    )
  }

  if (state.status === 'missing' || countdown.expired) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#FAF8F5] px-6 text-center text-[#111827]">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-[#111827]/8">
          <Clock className="size-7" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-extrabold tracking-tight">{countdown.expired ? t.expired : t.notFound}</h1>
        <p className="max-w-md text-sm leading-relaxed text-[#5B6170]">
          {t.disclaimer}
        </p>
        <a
          href="/"
          className="mt-2 flex h-11 items-center rounded-full bg-[#059669] px-5 text-sm font-bold text-white"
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

  return (
    <div className="handoff-print-root min-h-screen bg-[#F3F0EA] text-[#111827]">
      {/* Expiry banner */}
      <div className="handoff-no-print sticky top-0 z-30 border-b border-[#111827]/10 bg-[#111827] px-4 py-2.5 text-[#FAF8F5]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="flex items-center gap-2">
            <Clock className="size-4 text-amber-300" aria-hidden="true" />
            {t.expires} {countdown.label}
            <span className="hidden font-mono font-semibold opacity-70 sm:inline">· {data.passId}</span>
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] opacity-80">{t.badge}</span>
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6 lg:py-8">
        {/* Header */}
        <header className="flex flex-col gap-4 rounded-[1.75rem] border border-[#E7E1D8] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-[#059669] text-white">
                <Stethoscope className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-mono text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#059669]">
                  PediTalk Clinic Handoff
                </p>
                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{data.patientName}</h1>
                <p className="text-sm font-semibold text-[#5B6170]">
                  {[
                    data.age ? `${lang === 'es' ? 'Edad' : 'Age'} ${data.age}` : null,
                    data.weight || null,
                    tr(data.relationship),
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                className="flex items-center overflow-hidden rounded-full border-2 border-[#E7E1D8] bg-white text-xs font-extrabold"
                role="group"
                aria-label="Handoff language"
              >
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  aria-pressed={lang === 'en'}
                  className={cn('px-3 py-2', lang === 'en' ? 'bg-[#111827] text-white' : 'text-[#5B6170]')}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('es')}
                  aria-pressed={lang === 'es'}
                  className={cn('px-3 py-2', lang === 'es' ? 'bg-[#059669] text-white' : 'text-[#5B6170]')}
                >
                  ES
                </button>
              </div>
              <button
                type="button"
                onClick={copyChart}
                className="handoff-no-print flex h-10 items-center gap-1.5 rounded-full bg-[#059669] px-4 text-xs font-bold text-white hover:bg-[#047857]"
              >
                {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                {copied ? t.copied : t.copy}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="handoff-no-print flex h-10 items-center gap-1.5 rounded-full border-2 border-[#E7E1D8] bg-white px-4 text-xs font-bold hover:border-[#111827]/30"
              >
                <Printer className="size-4" aria-hidden="true" />
                {t.print}
              </button>
              <button
                type="button"
                onClick={exportFhir}
                className="handoff-no-print flex h-10 items-center gap-1.5 rounded-full border-2 border-[#E7E1D8] bg-white px-4 text-xs font-bold hover:border-[#111827]/30"
              >
                <FileJson className="size-4" aria-hidden="true" />
                {t.exportFhir}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FAF8F5] px-4 py-3 ring-1 ring-[#E7E1D8]">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-extrabold uppercase tracking-wider',
                  urgent ? 'bg-red-600 text-white' : moderate ? 'bg-amber-400 text-[#111827]' : 'bg-[#059669] text-white',
                )}
              >
                {urgent && <AlertTriangle className="size-3.5" aria-hidden="true" />}
                {tr(data.urgency.label)}
              </span>
              <span className="text-xs font-bold text-[#5B6170]">{t.urgency}</span>
            </div>
            <p className="max-w-xl text-xs font-semibold leading-snug text-[#374151]">{tt(data.urgency.hint)}</p>
          </div>
        </header>

        {/* Boundary notice */}
        <div className="flex items-start gap-2.5 rounded-2xl border-2 border-amber-500/50 bg-amber-50 px-4 py-3 text-xs font-bold leading-relaxed text-amber-950">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-700" aria-hidden="true" />
          <p>{t.disclaimer}</p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.55fr_0.85fr]">
          <div className="flex flex-col gap-5">
            {/* Chief complaint + onset */}
            <section className="rounded-[1.75rem] border border-[#E7E1D8] bg-white p-5 shadow-sm sm:p-6">
              <p className="font-mono text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#059669]">
                {t.chiefComplaint}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {data.concerns.map((item) => (
                  <span key={item} className="rounded-lg bg-[#059669]/10 px-2.5 py-1 text-sm font-bold text-[#065F46]">
                    {tr(item)}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-pretty text-base leading-relaxed text-[#111827]">
                {data.description ? tt(data.description) : t.none}
              </p>
              <dl className="mt-4 grid gap-3 border-t border-[#E7E1D8] pt-4 sm:grid-cols-3">
                <div>
                  <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#5B6170]">{t.onset}</dt>
                  <dd className="mt-1 text-sm font-extrabold">
                    {tr(data.duration) || t.none}
                    {data.course ? <span className="block text-xs font-semibold text-[#5B6170]">{tr(data.course)}</span> : null}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#5B6170]">{t.temp}</dt>
                  <dd className="mt-1 text-sm font-extrabold">{data.temperature || t.none}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#5B6170]">{t.vitals}</dt>
                  <dd className="mt-1 text-sm font-semibold">{data.vitals ? tt(data.vitals) : t.none}</dd>
                </div>
              </dl>
            </section>

            {/* SBAR */}
            <section className="rounded-[1.75rem] border border-[#E7E1D8] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#059669]">{t.sbar}</p>
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#5B6170]">
                  {t.generated} {new Date(data.generatedAt).toLocaleString(lang === 'es' ? 'es-US' : 'en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                </span>
              </div>
              <div className="mt-3 flex flex-col gap-3">
                {sbarRows.map((row) => (
                  <div key={row.key} className="flex items-start gap-3 rounded-2xl bg-[#FAF8F5] p-3.5 ring-1 ring-[#E7E1D8]">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#059669] font-mono text-xs font-extrabold text-white">
                      {row.key}
                    </span>
                    <div>
                      <p className="font-mono text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#5B6170]">{row.label}</p>
                      <p className="mt-0.5 text-pretty text-sm font-semibold leading-relaxed text-[#111827]">{row.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="flex flex-col gap-5">
            {/* Safety / meds / allergies */}
            <section className="rounded-[1.75rem] border border-[#E7E1D8] bg-white p-5 shadow-sm sm:p-6">
              <p className="font-mono text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#059669]">{t.safety}</p>
              <dl className="mt-3 flex flex-col gap-3 text-sm">
                <div
                  className={cn(
                    'rounded-2xl border p-3',
                    data.allergies ? 'border-red-500/45 bg-red-50 text-red-950' : 'border-[#E7E1D8] bg-[#FAF8F5]',
                  )}
                >
                  <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] opacity-80">{t.allergies}</dt>
                  <dd className="mt-0.5 font-extrabold">{data.allergies ? tt(data.allergies) : lang === 'es' ? 'Ninguna reportada' : 'None reported'}</dd>
                </div>
                <div className="rounded-2xl bg-[#FAF8F5] p-3 ring-1 ring-[#E7E1D8]">
                  <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#5B6170]">{t.meds}</dt>
                  <dd className="mt-0.5 font-semibold">{data.medsTried ? tt(data.medsTried) : t.none}</dd>
                </div>
                <div className="rounded-2xl bg-[#FAF8F5] p-3 ring-1 ring-[#E7E1D8]">
                  <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#5B6170]">{t.conditions}</dt>
                  <dd className="mt-0.5 font-semibold">{data.conditions ? tt(data.conditions) : t.none}</dd>
                </div>
                <div
                  className={cn(
                    'rounded-2xl border p-3',
                    data.highRiskFlag ? 'border-red-500/50 bg-red-50' : 'border-[#E7E1D8] bg-[#FAF8F5]',
                  )}
                >
                  <dt className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#5B6170]">
                    {t.redFlags}
                    {data.highRiskFlag && <AlertTriangle className="size-3.5 text-red-600" aria-hidden="true" />}
                  </dt>
                  {data.redFlags.length > 0 ? (
                    <dd className="mt-1.5 flex flex-wrap gap-1.5">
                      {data.redFlags.map((flag) => (
                        <span key={flag} className="rounded-md bg-white px-2 py-0.5 text-xs font-bold ring-1 ring-[#111827]/15">
                          ✓ {tr(flag)}
                        </span>
                      ))}
                    </dd>
                  ) : (
                    <dd className="mt-1 text-xs font-semibold text-[#5B6170]">{t.noFlags}</dd>
                  )}
                </div>
              </dl>
            </section>

            {/* Questions */}
            <section className="rounded-[1.75rem] border-2 border-[#F97316]/50 bg-[#FFF7ED] p-5 shadow-sm sm:p-6">
              <p className="font-mono text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#C2410C]">{t.questions}</p>
              <p className="mt-2 text-base font-extrabold leading-snug">“{tt(data.question)}”</p>
              {data.extraQuestion && <p className="mt-2 text-sm font-semibold">“{tt(data.extraQuestion)}”</p>}
              {data.pinnedQuestions.length > 0 && (
                <ul className="mt-2 flex flex-col gap-1 text-sm font-semibold">
                  {data.pinnedQuestions.map((q) => (
                    <li key={q}>• {tt(q)}</li>
                  ))}
                </ul>
              )}
              {data.visitGoal && (
                <p className="mt-2 text-xs font-bold text-[#9A3412]">
                  {lang === 'es' ? 'Meta' : 'Goal'}: {tr(data.visitGoal)}
                </p>
              )}
            </section>

            {/* Photos (only when parent explicitly shared them) */}
            {data.photos.length > 0 && (
              <section className="rounded-[1.75rem] border border-[#E7E1D8] bg-white p-5 shadow-sm sm:p-6">
                <p className="font-mono text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#059669]">{t.photos}</p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {data.photos.map((photo, i) => (
                    <figure key={`${photo.takenAt}-${i}`} className="overflow-hidden rounded-2xl bg-[#FAF8F5] ring-1 ring-[#E7E1D8]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo.dataUrl} alt={`${photo.label} — ${photo.takenAt}`} className="aspect-square w-full object-cover" />
                      <figcaption className="px-2.5 py-2 text-[11px] font-bold leading-snug">
                        {photo.label}
                        <span className="block font-mono text-[10px] font-semibold text-[#5B6170]">{photo.takenAt}</span>
                        {photo.note && <span className="block font-medium text-[#374151]">{tt(photo.note)}</span>}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            )}

            {/* QR + boundary */}
            <section className="handoff-no-print flex items-center gap-3 rounded-[1.75rem] border border-[#E7E1D8] bg-white p-4 shadow-sm">
              {siteUrl && (
                <div className="shrink-0 rounded-xl bg-white p-1.5 ring-1 ring-[#E7E1D8]">
                  <QRCodeSVG value={siteUrl} size={72} level="L" bgColor="#FFFFFF" fgColor="#111827" />
                </div>
              )}
              <div>
                <p className="font-mono text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#5B6170]">
                  {t.badge}
                </p>
                <p className="mt-1 text-xs font-semibold leading-snug text-[#374151]">{t.expires} {countdown.label}</p>
                <p className="mt-1 text-[10px] leading-snug text-[#5B6170]">
                  {lang === 'es'
                    ? 'Sin cuenta ni licencia. El enlace es temporal y se puede revocar.'
                    : 'No staff account or per-seat license needed. This link is temporary and can be revoked by the family.'}
                </p>
              </div>
            </section>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#111827]/10 pt-4 text-[11px] leading-relaxed text-[#5B6170]">
          <p className="max-w-3xl">
            <strong className="font-bold text-[#111827]">PediTalk</strong> · {t.disclaimer}
          </p>
          <a href="/" className="handoff-no-print font-bold text-[#059669] underline-offset-2 hover:underline">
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
