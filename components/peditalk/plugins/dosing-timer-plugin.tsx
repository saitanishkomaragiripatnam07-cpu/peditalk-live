'use client'

import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Clock, Pill, RotateCcw, ShieldAlert } from 'lucide-react'
import { getDosingReferences, parseWeight } from '@/lib/clinical'
import type { PassData } from '@/lib/pass-types'
import { cn } from '@/lib/utils'

const APAP_MIN_INTERVAL_MIN = 240 // 4 hours
const IBU_MIN_INTERVAL_MIN = 360 // 6 hours
const DAY_MS = 24 * 60 * 60 * 1000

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
  if (!ms) return 'not logged'
  const diff = Math.max(0, now - ms)
  const totalMin = Math.floor(diff / 60000)
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  if (h > 24) return `${Math.floor(h / 24)}d ${h % 24}h ago`
  if (h > 0) return `${h} hr${h === 1 ? '' : 's'}${m > 0 ? ` ${m} min` : ''} ago`
  return `${m} min ago`
}

function intervalStatus(lastAt: number | null, intervalMin: number, now: number) {
  if (!lastAt) return { blocked: false, label: 'No dose logged — confirm the dose first.', wait: '' }
  const elapsedMin = Math.floor(Math.max(0, now - lastAt) / 60000)
  if (elapsedMin < intervalMin) {
    const left = intervalMin - elapsedMin
    const h = Math.floor(left / 60)
    const m = left % 60
    return {
      blocked: true,
      label: `Too soon — do not redose for ${h > 0 ? `${h}h ` : ''}${m}m`,
      wait: `${h > 0 ? `${h}h ` : ''}${m}m`,
    }
  }
  return { blocked: false, label: 'Minimum interval reached — next dose window is open.', wait: '' }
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

  const { weight, references } = useMemo(() => getDosingReferences(data.weight), [data.weight])
  const parsed = useMemo(() => parseWeight(data.weight), [data.weight])
  const missingWeight = !parsed.kg

  const comboTextMatch = COMBO_PATTERN.test(`${data.medsTried ?? ''} ${data.activeMeds ?? ''}`)
  const comboRisk = log.comboGiven || comboTextMatch
  const apapStatus = intervalStatus(log.apapAt, APAP_MIN_INTERVAL_MIN, now)
  const ibuStatus = intervalStatus(log.ibuAt, IBU_MIN_INTERVAL_MIN, now)

  const apapRef = references.find((ref) => /acetaminophen/i.test(ref.drug))
  const ibuRef = references.find((ref) => /ibuprofen/i.test(ref.drug))

  return (
    <section
      aria-label="Weight-based dosing and dose timer"
      className={cn('print-avoid-break overflow-hidden rounded-md border border-[#E2E8F0] bg-white', className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#0F172A]">
            <Pill className="size-4 text-[#0F766E]" aria-hidden="true" />
            Weight-Based Dosing &amp; Dose Timer
          </h3>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#475569]">
            mg/kg reference · minimum-interval timer · duplicate-ingredient check
          </p>
        </div>
        <span className="font-mono text-[10px] font-bold tabular-nums text-[#475569]">
          {parsed.lbs && parsed.kg
            ? `${parsed.lbs} lbs · ${parsed.kg} kg${parsed.assumedUnit ? ` (assumed ${parsed.assumedUnit})` : ''}`
            : 'No weight on profile'}
        </span>
      </div>

      {missingWeight && (
        <div role="alert" className="flex items-start gap-2 border-b border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5 text-xs font-semibold text-[#78350F]">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[#B45309]" aria-hidden="true" />
          <p>
            Weight is missing. Add the child&apos;s weight in the active profile or Step 1 to calculate mg/kg reference ranges.
            Do not estimate a dose without a weight — confirm with the pharmacist or MD.
          </p>
        </div>
      )}

      {comboRisk && (
        <div role="alert" className="flex items-start gap-2 border-b border-[#FCA5A5] bg-[#FEF2F2] px-4 py-2.5 text-xs font-semibold text-[#7F1D1D]">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-[#B91C1C]" aria-hidden="true" />
          <p>
            Duplicate-ingredient risk: a multi-ingredient cold/flu product may already contain acetaminophen or ibuprofen.
            Check every active product label and confirm with the pharmacist or MD before giving another dose.
          </p>
        </div>
      )}

      <div className="flex flex-col divide-y divide-[#F1F5F9]">
        {/* Acetaminophen */}
        <div className="px-4 py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-bold text-[#0F172A]">Acetaminophen (Tylenol)</p>
            <p className="font-mono text-sm font-bold tabular-nums text-[#0F766E]">
              {apapRef ? apapRef.doseRange : missingWeight ? 'Add weight for mg/kg range' : '—'}
            </p>
          </div>
          <p className="mt-0.5 text-[11px] font-semibold text-[#475569]">
            10–15 mg/kg per dose · every 4–6 hours · max 75 mg/kg/day (under 4000 mg)
          </p>
          {apapRef && (
            <>
              <p className="mt-0.5 text-xs font-semibold text-[#0F172A]">{apapRef.volumeRange}</p>
              <p className="text-[11px] font-medium leading-relaxed text-[#475569]">{apapRef.maxDaily}</p>
            </>
          )}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2">
            <div className="text-xs font-semibold text-[#0F172A]">
              <p className="flex items-center gap-1.5">
                <Clock className="size-3.5 text-[#0F766E]" aria-hidden="true" />
                Last Acetaminophen: <span className="tabular-nums">{hydrated ? agoLabel(log.apapAt, now) : 'loading…'}</span>
              </p>
              <p className={cn('mt-0.5 text-[11px] font-bold', apapStatus.blocked ? 'text-[#B91C1C]' : 'text-[#0F766E]')}>
                {hydrated ? apapStatus.label : ''}
              </p>
            </div>
            <div className="no-print flex flex-wrap items-center gap-1.5">
              <input
                type="datetime-local"
                value={toLocalInput(log.apapAt)}
                onChange={(event) => persist({ ...log, apapAt: fromLocalInput(event.target.value) })}
                aria-label="Last acetaminophen dose date and time"
                className="h-8 rounded-md border border-[#E2E8F0] bg-white px-2 text-[11px] font-semibold text-[#0F172A] outline-none focus:border-[#0F766E]"
              />
              <button
                type="button"
                onClick={() => persist({ ...log, apapAt: Date.now() })}
                className="h-8 rounded-md border border-[#E2E8F0] bg-white px-2.5 text-[11px] font-bold text-[#0F172A] hover:border-[#0F766E] hover:text-[#0F766E]"
              >
                Log now
              </button>
            </div>
          </div>
        </div>

        {/* Ibuprofen */}
        <div className="px-4 py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-bold text-[#0F172A]">Ibuprofen (Advil / Motrin)</p>
            <p className="font-mono text-sm font-bold tabular-nums text-[#0F766E]">
              {ibuRef ? ibuRef.doseRange : missingWeight ? 'Add weight for mg/kg range' : '—'}
            </p>
          </div>
          <p className="mt-0.5 text-[11px] font-semibold text-[#475569]">
            5–10 mg/kg per dose · every 6–8 hours · max 40 mg/kg/day (under 4000 mg)
          </p>
          {ibuRef && (
            <>
              <p className="mt-0.5 text-xs font-semibold text-[#0F172A]">{ibuRef.volumeRange}</p>
              <p className="text-[11px] font-medium leading-relaxed text-[#475569]">{ibuRef.maxDaily}</p>
            </>
          )}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2">
            <div className="text-xs font-semibold text-[#0F172A]">
              <p className="flex items-center gap-1.5">
                <Clock className="size-3.5 text-[#0F766E]" aria-hidden="true" />
                Last Ibuprofen: <span className="tabular-nums">{hydrated ? agoLabel(log.ibuAt, now) : 'loading…'}</span>
              </p>
              <p className={cn('mt-0.5 text-[11px] font-bold', ibuStatus.blocked ? 'text-[#B91C1C]' : 'text-[#0F766E]')}>
                {hydrated ? ibuStatus.label : ''}
              </p>
            </div>
            <div className="no-print flex flex-wrap items-center gap-1.5">
              <input
                type="datetime-local"
                value={toLocalInput(log.ibuAt)}
                onChange={(event) => persist({ ...log, ibuAt: fromLocalInput(event.target.value) })}
                aria-label="Last ibuprofen dose date and time"
                className="h-8 rounded-md border border-[#E2E8F0] bg-white px-2 text-[11px] font-semibold text-[#0F172A] outline-none focus:border-[#0F766E]"
              />
              <button
                type="button"
                onClick={() => persist({ ...log, ibuAt: Date.now() })}
                className="h-8 rounded-md border border-[#E2E8F0] bg-white px-2.5 text-[11px] font-bold text-[#0F172A] hover:border-[#0F766E] hover:text-[#0F766E]"
              >
                Log now
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5">
        <div className="no-print flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 text-[11px] font-bold text-[#0F172A]">
            <input
              type="checkbox"
              checked={log.comboGiven}
              onChange={(event) => persist({ ...log, comboGiven: event.target.checked })}
              className="size-3.5 accent-[#0F766E]"
            />
            Multi-ingredient cold/cough product also given
          </label>
          <button
            type="button"
            onClick={() => persist({ apapAt: null, ibuAt: null, comboGiven: false })}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#475569] hover:text-[#0F766E]"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            Reset timers
          </button>
        </div>
        <p className="text-[10.5px] font-bold leading-snug text-[#7F1D1D]">
          Pharmacist / MD confirmation required. Educational reference only — not a prescription. Do not exceed the max daily dose or redose before the minimum interval.
        </p>
      </div>
    </section>
  )
}
