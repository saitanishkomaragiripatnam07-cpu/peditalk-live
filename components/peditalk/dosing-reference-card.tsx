'use client'

import { useMemo, useState } from 'react'
import { Pill, ShieldAlert } from 'lucide-react'
import { getDosingReferences, parseWeight } from '@/lib/clinical'
import type { PassData } from '@/lib/pass-types'
import { cn } from '@/lib/utils'

type DoseKey = 'none' | '30m' | '1h' | '2h' | '4h' | '6h'

const DOSE_OPTIONS: { value: DoseKey; label: string; minutes: number | null }[] = [
  { value: 'none', label: 'Not given', minutes: null },
  { value: '30m', label: '30 min ago', minutes: 30 },
  { value: '1h', label: '1 hr ago', minutes: 60 },
  { value: '2h', label: '2 hrs ago', minutes: 120 },
  { value: '4h', label: '4 hrs ago', minutes: 240 },
  { value: '6h', label: '6 hrs ago', minutes: 360 },
]

function labelFor(key: DoseKey) {
  return DOSE_OPTIONS.find((item) => item.value === key)?.label ?? 'Not given'
}

function elapsedFor(key: DoseKey) {
  return DOSE_OPTIONS.find((item) => item.value === key)?.minutes ?? null
}

function nextWindow(key: DoseKey, intervalMinutes: number) {
  const elapsed = elapsedFor(key)
  if (elapsed === null) return 'No dose logged'
  if (elapsed >= intervalMinutes) return 'Next dose window is open'
  const left = intervalMinutes - elapsed
  const h = Math.floor(left / 60)
  const m = left % 60
  return `Next dose no sooner than ${h > 0 ? `${h}h ` : ''}${m > 0 ? `${m}m` : ''}`.trim()
}

/** Parent-safe weight-based OTC reference with a simple last-dose timer log. */
export function DosingReferenceCard({
  data,
  className,
}: {
  data: PassData
  className?: string
}) {
  const [lastIbuprofen, setLastIbuprofen] = useState<DoseKey>('4h')
  const [lastAcetaminophen, setLastAcetaminophen] = useState<DoseKey>('6h')
  const { weight, references } = useMemo(() => getDosingReferences(data.weight), [data.weight])
  const parsed = useMemo(() => parseWeight(data.weight), [data.weight])

  return (
    <section
      className={cn('print-avoid-break overflow-hidden rounded-md border border-border bg-white', className)}
      aria-label="Pediatric weight-based dosing reference"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-[#F8FAFC] px-4 py-2.5">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
            <Pill className="size-4 text-primary" aria-hidden="true" />
            Pediatric Reference Calculator
          </h3>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#475569]">
            Weight-based fever &amp; medication reference
          </p>
        </div>
        <span className="rounded border border-border bg-white px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums text-muted-foreground">
          {parsed.lbs && parsed.kg
            ? `${parsed.lbs} lbs · ${parsed.kg} kg`
            : 'Add weight for dosing'}
        </span>
      </div>

      {references.length === 0 ? (
        <div className="px-4 py-4 text-xs font-medium leading-relaxed text-[#475569]">
          Add the child’s weight (for example, “35 lbs” or “16 kg”) to see weight-based reference ranges. Confirm every dose
          with your pediatrician or pharmacist.
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-border">
          {references.map((ref) => {
            const isIbuprofen = /ibuprofen/i.test(ref.drug)
            const logKey = isIbuprofen ? lastIbuprofen : lastAcetaminophen
            const setKey = isIbuprofen ? setLastIbuprofen : setLastAcetaminophen
            const interval = isIbuprofen ? 360 : 240
            const shortName = isIbuprofen ? 'Ibuprofen' : 'Acetaminophen'
            return (
              <div key={ref.drug} className="px-4 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-bold text-foreground">{ref.drug}</p>
                  <p className="font-mono text-sm font-bold tabular-nums text-primary">{ref.doseRange}</p>
                </div>
                {ref.volumeRange && (
                  <p className="mt-0.5 text-xs font-semibold text-[#0F172A]">{ref.volumeRange}</p>
                )}
                <p className="mt-0.5 text-[11px] font-medium leading-relaxed text-[#475569]">{ref.frequency}</p>
                <p className="text-[11px] font-bold text-[#0F172A]">{ref.maxDaily}</p>
                <ul className="mt-1 flex flex-col gap-0.5 text-[10.5px] leading-snug text-[#475569]">
                  {ref.cautions.map((caution) => (
                    <li key={caution}>• {caution}</li>
                  ))}
                </ul>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2">
                  <p className="text-xs font-semibold text-[#0F172A]">
                    Last {shortName}:{' '}
                    <span className="tabular-nums">{logKey === 'none' ? 'not given' : labelFor(logKey)}</span>
                    <span className="mx-1.5 text-[#CBD5E1]">·</span>
                    <span className="font-medium text-[#475569]">{nextWindow(logKey, interval)}</span>
                  </p>
                  <label className="no-print flex items-center gap-1.5 text-[10px] font-bold text-[#475569]">
                    Log last dose
                    <select
                      value={logKey}
                      onChange={(event) => setKey(event.target.value as DoseKey)}
                      className="h-8 rounded-md border border-[#E2E8F0] bg-white px-2 text-[11px] font-semibold text-[#0F172A] outline-none focus:border-primary"
                      aria-label={`Last ${shortName} dose time`}
                    >
                      {DOSE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-[#F8FAFC] px-4 py-2.5">
        <p className="text-[11px] font-semibold text-[#0F172A]">
          Last Ibuprofen: <span className="tabular-nums">{labelFor(lastIbuprofen)}</span>
          <span className="mx-1.5 text-[#CBD5E1]">·</span>
          Last Acetaminophen: <span className="tabular-nums">{labelFor(lastAcetaminophen)}</span>
        </p>
        <p className="flex items-center gap-1.5 text-[10.5px] font-bold text-[#991B1B]">
          <ShieldAlert className="size-3.5 shrink-0" aria-hidden="true" />
          Confirm dose with your pediatrician/pharmacist. Not a prescription.
        </p>
      </div>
    </section>
  )
}
