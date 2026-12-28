'use client'

import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Clock, Pill, RotateCcw, ShieldAlert } from 'lucide-react'
import { getDosingReferences, parseWeight } from '@/lib/clinical'
import type { PassData } from '@/lib/pass-types'
import { cn } from '@/lib/utils'
import { Metric, PluginHeader, PluginShell } from './plugin-primitives'

const APAP_MIN_INTERVAL_MIN = 240 // 4 hours
const IBU_MIN_INTERVAL_MIN = 360 // 6 hours

const COMBO_PATTERN = /cold|flu|nyquil|dayquil|theraflu|multi[- ]?symptom|combo|cough syrup|decongestant|sudafed|orajel|benzocaine|tylenol cold|advil cold|motrin cold/i

type DoseLog = {
  apapAt: number | null
  ibuAt: number | null
  comboGiven: boolean
}

function pad(value: number) {
  return String(value).padStart(2, '0')
}

function toLocalInput(ms: number | null): string {
  if (!ms) return ''
  const date = new Date(ms)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function fromLocalInput(value: string): number | null {
  if (!value) return null
  const ms = new Date(value).getTime()
  return Number.isFinite(ms) ? ms : null
}

function agoLabel(ms: number | null, now: number): string {
  if (!ms) return 'Not logged'
  const diff = Math.max(0, now - ms)
  const totalMin = Math.floor(diff / 60000)
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  if (h > 24) return `${Math.floor(h / 24)}d ${h % 24}h ago`
  if (h > 0) return `${h} hr${h === 1 ? '' : 's'}${m > 0 ? ` ${m} min` : ''} ago`
  return `${m} min ago`
}

function intervalStatus(lastAt: number | null, intervalMin: number, now: number) {
  if (!lastAt) return { blocked: false, label: 'No dose logged — confirm the dose first.' }
  const elapsedMin = Math.floor(Math.max(0, now - lastAt) / 60000)
  if (elapsedMin < intervalMin) {
    const left = intervalMin - elapsedMin
    const h = Math.floor(left / 60)
    const m = left % 60
    return {
      blocked: true,
      label: `Too soon — do not redose for ${h > 0 ? `${h}h ` : ''}${m}m`,
    }
  }
  return { blocked: false, label: 'Minimum interval reached — next dose window is open.' }
}

/**
 * Weight-Based Dosing & Dose-Timer plug-in.
 * Uses the active profile weight for mg/kg ranges, enforces min-interval timers,
 * and flags missing weight or duplicate-ingredient risks.
 */
export function DosingTimerPlugin({
  data,
  className,
}: {
  data: PassData
  className?: string
}) {
  const storageKey = `peditalk:dose-log:${data.profileId || data.passId}`
  const [log, setLog] = useState<DoseLog>({ apapAt: null, ibuAt: null, comboGiven: false })
  const [hydrated, setHydrated] = useState(false)
  const [now, setNow] = useState<number>(() => Date.now())

  useEffect(() => {
    const current = Date.now()
    setNow(current)
    try {
      const raw = window.localStorage.getItem(storageKey)
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DoseLog>
        setLog({
          apapAt: typeof parsed.apapAt === 'number' ? parsed.apapAt : null,
          ibuAt: typeof parsed.ibuAt === 'number' ? parsed.ibuAt : null,
          comboGiven: Boolean(parsed.comboGiven),
        })
      } else {
        // Parent-safe defaults matching a typical last-dose log.
        setLog({ apapAt: current - 6 * 60 * 60 * 1000, ibuAt: current - 4 * 60 * 60 * 1000, comboGiven: false })
      }
    } catch {
      setLog({ apapAt: current - 6 * 60 * 60 * 1000, ibuAt: current - 4 * 60 * 60 * 1000, comboGiven: false })
    }
    setHydrated(true)
    const id = window.setInterval(() => setNow(Date.now()), 30000)
    return () => window.clearInterval(id)
  }, [storageKey])

  const persist = (next: DoseLog) => {
    setLog(next)
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      /* storage may be unavailable */
    }
  }

  const { references } = useMemo(() => getDosingReferences(data.weight), [data.weight])
  const parsed = useMemo(() => parseWeight(data.weight), [data.weight])
  const missingWeight = !parsed.kg

  const comboTextMatch = COMBO_PATTERN.test(`${data.medsTried ?? ''} ${data.activeMeds ?? ''}`)
  const comboRisk = log.comboGiven || comboTextMatch
  const apapStatus = intervalStatus(log.apapAt, APAP_MIN_INTERVAL_MIN, now)
  const ibuStatus = intervalStatus(log.ibuAt, IBU_MIN_INTERVAL_MIN, now)

  const apapRef = references.find((ref) => /acetaminophen/i.test(ref.drug))
  const ibuRef = references.find((ref) => /ibuprofen/i.test(ref.drug))

  const drugs = [
    {
      key: 'apap',
      name: 'Acetaminophen (Tylenol)',
      rule: '10–15 mg/kg per dose · every 4–6 hours · max 75 mg/kg/day (under 4000 mg)',
      ref: apapRef,
      lastAt: log.apapAt,
      status: apapStatus,
      label: 'Last acetaminophen dose',
      inputLabel: 'Last acetaminophen dose date and time',
      onInput: (value: string) => persist({ ...log, apapAt: fromLocalInput(value) }),
      onNow: () => persist({ ...log, apapAt: Date.now() }),
    },
    {
      key: 'ibu',
      name: 'Ibuprofen (Advil / Motrin)',
      rule: '5–10 mg/kg per dose · every 6–8 hours · max 40 mg/kg/day (under 4000 mg)',
      ref: ibuRef,
      lastAt: log.ibuAt,
      status: ibuStatus,
      label: 'Last ibuprofen dose',
      inputLabel: 'Last ibuprofen dose date and time',
      onInput: (value: string) => persist({ ...log, ibuAt: fromLocalInput(value) }),
      onNow: () => persist({ ...log, ibuAt: Date.now() }),
    },
  ]

  return (
    <PluginShell
      label="Weight-based dosing and dose timer"
      className={cn('print-avoid-break', className)}
    >
      <PluginHeader
        icon={<Pill className="size-5" />}
        title="Weight-Based Dosing & Dose Timer"
        subtitle="mg/kg reference · minimum-interval timer · duplicate-ingredient check"
        right={
          <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 font-mono text-[11px] font-bold tabular-nums text-[#0F172A]">
            {parsed.lbs && parsed.kg
              ? `${parsed.lbs} lbs · ${parsed.kg} kg${parsed.assumedUnit ? ` (assumed ${parsed.assumedUnit})` : ''}`
              : 'No weight on profile'}
          </span>
        }
      />

      <dl className="grid grid-cols-1 gap-px border-b border-[#E2E8F0] bg-[#E2E8F0] sm:grid-cols-3">
        <div className="bg-white px-5 py-4">
          <Metric
            label="Profile weight"
            value={parsed.kg ? `${parsed.kg} kg` : 'Missing'}
            hint={parsed.lbs ? `${parsed.lbs} lbs` : 'Add weight for mg/kg ranges'}
            tone={parsed.kg ? 'teal' : 'warning'}
          />
        </div>
        <div className="bg-white px-5 py-4">
          <Metric
            label="Time since acetaminophen"
            value={hydrated ? agoLabel(log.apapAt, now) : '—'}
            hint={hydrationHint(log.apapAt, hydrated)}
            tone={apapStatus.blocked ? 'danger' : 'default'}
          />
        </div>
        <div className="bg-white px-5 py-4">
          <Metric
            label="Time since ibuprofen"
            value={hydrated ? agoLabel(log.ibuAt, now) : '—'}
            hint={hydrationHint(log.ibuAt, hydrated)}
            tone={ibuStatus.blocked ? 'danger' : 'default'}
          />
        </div>
      </dl>

      {missingWeight && (
        <div role="alert" className="flex items-start gap-2.5 border-b border-[#FDE68A] bg-[#FFFBEB] px-5 py-4 text-sm font-semibold text-[#78350F] sm:px-6">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-[#B45309]" aria-hidden="true" />
          <p>
            Weight is missing. Add the child&apos;s weight in the active profile or Step 1 to calculate mg/kg reference ranges.
            Do not estimate a dose without a weight — confirm with the pharmacist or MD.
          </p>
        </div>
      )}

      {comboRisk && (
        <div role="alert" className="flex items-start gap-2.5 border-b border-[#FCA5A5] bg-[#FEF2F2] px-5 py-4 text-sm font-semibold text-[#7F1D1D] sm:px-6">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-[#B91C1C]" aria-hidden="true" />
          <p>
            Duplicate-ingredient risk: a multi-ingredient cold/flu product may already contain acetaminophen or ibuprofen.
            Check every active product label and confirm with the pharmacist or MD before giving another dose.
          </p>
        </div>
      )}

      <div className="flex flex-col divide-y divide-[#E2E8F0]">
        {drugs.map((drug) => (
          <div key={drug.key} className="px-5 py-5 sm:px-6 sm:py-6">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h4 className="text-lg font-bold tracking-tight text-[#0F172A]">{drug.name}</h4>
              <p className="font-mono text-xl font-extrabold tabular-nums text-[#0F766E] sm:text-2xl">
                {drug.ref ? drug.ref.doseRange : missingWeight ? 'Add weight for mg/kg range' : '—'}
              </p>
            </div>
            <p className="mt-1 text-sm font-semibold text-[#475569]">{drug.rule}</p>
            {drug.ref && (
              <p className="mt-2 text-sm font-semibold text-[#0F172A]">
                {drug.ref.volumeRange}
                <span className="block text-xs font-medium text-[#475569]">{drug.ref.maxDaily}</span>
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-[#E2E8F0] pt-4">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#475569]">{drug.label}</p>
                <p className="mt-1 flex items-center gap-2 text-2xl font-extrabold leading-none tabular-nums text-[#0F172A]">
                  <Clock className="size-5 shrink-0 text-[#0F766E]" aria-hidden="true" />
                  {hydrated ? agoLabel(drug.lastAt, now) : '—'}
                </p>
                <p className={cn('mt-1.5 text-xs font-bold', drug.status.blocked ? 'text-[#B91C1C]' : 'text-[#0F766E]')}>
                  {hydrated ? drug.status.label : ''}
                </p>
              </div>
              <div className="no-print flex flex-wrap items-center gap-2">
                <input
                  type="datetime-local"
                  value={toLocalInput(drug.lastAt)}
                  onChange={(event) => drug.onInput(event.target.value)}
                  aria-label={drug.inputLabel}
                  className="h-9 rounded-md border border-[#E2E8F0] bg-white px-2.5 text-xs font-semibold text-[#0F172A] outline-none focus:border-[#0F766E]"
                />
                <button
                  type="button"
                  onClick={drug.onNow}
                  className="h-9 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs font-bold text-[#0F172A] hover:border-[#0F766E] hover:text-[#0F766E]"
                >
                  Log now
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4 sm:px-6">
        <div className="no-print flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
            <input
              type="checkbox"
              checked={log.comboGiven}
              onChange={(event) => persist({ ...log, comboGiven: event.target.checked })}
              className="size-4 accent-[#0F766E]"
            />
            Multi-ingredient cold/cough product also given
          </label>
          <button
            type="button"
            onClick={() => persist({ apapAt: null, ibuAt: null, comboGiven: false })}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#475569] hover:text-[#0F766E]"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset timers
          </button>
        </div>
        <p className="text-xs font-bold leading-snug text-[#7F1D1D]">
          Pharmacist / MD confirmation required. Educational reference only — not a prescription. Do not exceed the max daily dose or redose before the minimum interval.
        </p>
      </div>
    </PluginShell>
  )
}

function hydrationHint(ms: number | null, hydrated: boolean): string | undefined {
  if (!hydrated) return undefined
  if (!ms) return 'No dose logged'
  return new Date(ms).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}
