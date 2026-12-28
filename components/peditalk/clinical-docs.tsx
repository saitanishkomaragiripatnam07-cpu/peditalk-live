'use client'

import { useEffect, useState } from 'react'
import { AlertTriangle, Check, Copy, Siren } from 'lucide-react'
import {
  buildFollowUpChecklist,
  buildSbar,
  buildSoap,
  buildTrajectory,
  evaluateTriage,
  type TriageResult,
} from '@/lib/clinical'
import type { PassData } from '@/lib/pass-types'
import { cn } from '@/lib/utils'

const SECTION_LABEL =
  'font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#475569]'

/** High-visibility ER / red-flag triage banner with clear action steps. */
export function ErTriageBanner({ triage, className }: { triage: TriageResult; className?: string }) {
  if (triage.level !== 'emergency' && triage.level !== 'urgent') return null
  const emergency = triage.level === 'emergency'
  return (
    <section
      role="alert"
      aria-label={emergency ? 'ER triage warning' : 'Urgent care warning'}
      className={cn(
        'print-avoid-break w-full border-l-4 px-4 py-3.5',
        emergency ? 'border-l-[#B91C1C] bg-[#FEF2F2] text-[#7F1D1D]' : 'border-l-[#B91C1C] bg-white text-[#0F172A]',
        emergency ? 'border border-[#FCA5A5]' : 'border border-[#FCA5A5]',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-md',
            emergency ? 'bg-[#B91C1C] text-white' : 'bg-[#FEF2F2] text-[#B91C1C]',
          )}
          aria-hidden="true"
        >
          {emergency ? <Siren className="size-5" /> : <AlertTriangle className="size-5" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-[0.1em]">
            <span className={cn('rounded px-1.5 py-0.5', emergency ? 'bg-[#B91C1C] text-white' : 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FCA5A5]')}>
              {emergency ? 'ER Triage' : 'Urgent — Same Day'}
            </span>
            <span>{emergency ? 'Call 911 or go to the ER now' : 'Call the clinic now or seek same-day care'}</span>
          </p>
          <p className="mt-1.5 text-sm font-semibold leading-snug">{triage.advice}</p>
          {triage.reasons.length > 0 && (
            <ul className="mt-2 flex flex-col gap-0.5 text-xs font-medium leading-relaxed">
              {triage.reasons.map((reason) => (
                <li key={reason}>• {reason}</li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-[11px] font-semibold leading-snug opacity-90">
            {emergency
              ? 'Do not wait for an appointment. Bring this summary to the ER if you can.'
              : 'Call the nurse line or clinic now. Go to the ER if breathing or alertness changes.'}
          </p>
        </div>
      </div>
    </section>
  )
}

function CopyButton({ text, label, copiedLabel }: { text: string; label: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        const area = document.createElement('textarea')
        area.value = text
        area.setAttribute('readonly', '')
        area.style.position = 'absolute'
        area.style.left = '-9999px'
        document.body.appendChild(area)
        area.select()
        document.execCommand('copy')
        document.body.removeChild(area)
      }
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="no-print inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-border bg-white px-2.5 text-xs font-bold text-foreground hover:border-primary hover:text-primary"
    >
      {copied ? <Check className="size-3.5 text-primary" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  )
}

/** Structured SBAR and SOAP blocks with one-click copy for EHR / chart paste. */
export function SbarSoapBlocks({ data, className }: { data: PassData; className?: string }) {
  const sbar = buildSbar(data)
  const soap = buildSoap(data)
  const rows = [
    { key: 'S', label: 'Situation', value: sbar.situation },
    { key: 'B', label: 'Background', value: sbar.background },
    { key: 'A', label: 'Assessment', value: sbar.assessment },
    { key: 'R', label: 'Recommendation', value: sbar.request },
  ]
  const soapRows = [
    { key: 'S', label: 'Subjective', value: soap.subjective },
    { key: 'O', label: 'Objective', value: soap.objective },
    { key: 'A', label: 'Assessment', value: soap.assessment },
    { key: 'P', label: 'Plan', value: soap.plan },
  ]

  return (
    <div className={cn('grid w-full gap-4 md:grid-cols-2', className)}>
      <section className="print-avoid-break overflow-hidden rounded-md border border-border bg-white">
        <div className="flex items-center justify-between gap-2 border-b border-border bg-[#F8FAFC] px-4 py-2.5">
          <div>
            <h3 className="text-sm font-bold text-foreground">SBAR Note</h3>
            <p className={SECTION_LABEL}>Situation · Background · Assessment · Recommendation</p>
          </div>
          <CopyButton text={sbar.full} label="Copy SBAR" copiedLabel="SBAR copied" />
        </div>
        <dl className="flex flex-col divide-y divide-border">
          {rows.map((row) => (
            <div key={row.key} className="flex gap-3 px-4 py-2.5">
              <dt className="flex size-6 shrink-0 items-center justify-center rounded bg-primary font-mono text-[11px] font-extrabold text-primary-foreground">
                {row.key}
              </dt>
              <div className="min-w-0">
                <p className={SECTION_LABEL}>{row.label}</p>
                <dd className="mt-0.5 text-xs font-medium leading-relaxed text-foreground">{row.value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      <section className="print-avoid-break overflow-hidden rounded-md border border-border bg-white">
        <div className="flex items-center justify-between gap-2 border-b border-border bg-[#F8FAFC] px-4 py-2.5">
          <div>
            <h3 className="text-sm font-bold text-foreground">SOAP Note</h3>
            <p className={SECTION_LABEL}>Subjective · Objective · Assessment · Plan</p>
          </div>
          <CopyButton text={soap.full} label="Copy SOAP" copiedLabel="SOAP copied" />
        </div>
        <dl className="flex flex-col divide-y divide-border">
          {soapRows.map((row) => (
            <div key={row.key} className="flex gap-3 px-4 py-2.5">
              <dt className="flex size-6 shrink-0 items-center justify-center rounded bg-primary font-mono text-[11px] font-extrabold text-primary-foreground">
                {row.key}
              </dt>
              <div className="min-w-0">
                <p className={SECTION_LABEL}>{row.label}</p>
                <dd className="mt-0.5 text-xs font-medium leading-relaxed text-foreground">{row.value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}

const TREND_STYLES: Record<string, string> = {
  Worsening: 'border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]',
  Improving: 'border-[#99F6E4] bg-[#F0FDFA] text-[#115E59]',
  Stable: 'border-[#CBD5E1] bg-[#F8FAFC] text-[#334155]',
  Fluctuating: 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]',
  'Not specified': 'border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]',
}

/** Onset, duration, severity trend, and milestone timeline. */
export function TrajectoryTimeline({ data, className }: { data: PassData; className?: string }) {
  const trajectory = buildTrajectory(data)
  return (
    <section className={cn('print-avoid-break overflow-hidden rounded-md border border-border bg-white', className)}>
      <div className="border-b border-border bg-[#F8FAFC] px-4 py-2.5">
        <h3 className="text-sm font-bold text-foreground">Symptom Trajectory</h3>
        <p className={SECTION_LABEL}>Onset · Duration · Severity Trend · Milestones</p>
      </div>
      <dl className="grid grid-cols-2 divide-x divide-border border-b border-border sm:grid-cols-4">
        <div className="px-4 py-3">
          <dt className={SECTION_LABEL}>Onset</dt>
          <dd className="mt-1 text-sm font-bold tabular-nums text-foreground">{trajectory.onset}</dd>
        </div>
        <div className="px-4 py-3">
          <dt className={SECTION_LABEL}>Duration</dt>
          <dd className="mt-1 text-sm font-bold tabular-nums text-foreground">{trajectory.duration}</dd>
        </div>
        <div className="px-4 py-3">
          <dt className={SECTION_LABEL}>Severity Trend</dt>
          <dd className="mt-1">
            <span
              className={cn(
                'inline-flex items-center rounded border px-2 py-0.5 text-xs font-bold',
                TREND_STYLES[trajectory.trend] ?? TREND_STYLES['Not specified'],
              )}
            >
              {trajectory.trend}
            </span>
          </dd>
        </div>
        <div className="px-4 py-3">
          <dt className={SECTION_LABEL}>Impact Severity</dt>
          <dd className="mt-1 text-sm font-bold tabular-nums text-foreground">
            {trajectory.severity}/10{' '}
            <span className="text-xs font-semibold text-muted-foreground">({trajectory.urgencyLevel})</span>
          </dd>
        </div>
      </dl>
      <ol className="flex flex-col divide-y divide-border">
        {trajectory.milestones.map((item) => (
          <li key={item.label} className="flex items-start gap-3 px-4 py-2.5">
            <span
              className={cn(
                'mt-1.5 size-2 shrink-0 rounded-full',
                item.status === 'watch' ? 'bg-[#B91C1C]' : item.status === 'current' ? 'bg-primary' : 'bg-[#94A3B8]',
              )}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-foreground">{item.label}</p>
              <p className="text-xs font-medium leading-relaxed text-muted-foreground">{item.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** Checkable follow-up checklist for parents, caregivers, and clinic staff. */
export function FollowUpChecklist({
  data,
  storageKey,
  className,
}: {
  data: PassData
  storageKey?: string
  className?: string
}) {
  const tasks = buildFollowUpChecklist(data)
  const key = storageKey ? `peditalk:followup:${storageKey}` : null
  const [checked, setChecked] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (!key) return
    try {
      const raw = window.localStorage.getItem(key)
      if (raw) setChecked(JSON.parse(raw) as Record<string, boolean>)
    } catch {
      /* ignore */
    }
  }, [key])

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      if (key) {
        try {
          window.localStorage.setItem(key, JSON.stringify(next))
        } catch {
          /* ignore */
        }
      }
      return next
    })
  }

  const groups = Array.from(new Set(tasks.map((task) => task.group)))
  const doneCount = tasks.filter((task) => checked[task.id]).length

  return (
    <section className={cn('print-avoid-break overflow-hidden rounded-md border border-border bg-white', className)}>
      <div className="flex items-center justify-between gap-2 border-b border-border bg-[#F8FAFC] px-4 py-2.5">
        <div>
          <h3 className="text-sm font-bold text-foreground">Follow-Up &amp; Care Checklist</h3>
          <p className={SECTION_LABEL}>For parents, caregivers, and clinic staff</p>
        </div>
        <span className="rounded border border-border bg-white px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums text-muted-foreground">
          {doneCount}/{tasks.length} done
        </span>
      </div>
      <div className="flex flex-col divide-y divide-border">
        {groups.map((group) => (
          <div key={group} className="px-4 py-3">
            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.08em] text-primary">{group}</p>
            <ul className="flex flex-col gap-2">
              {tasks
                .filter((task) => task.group === group)
                .map((task) => {
                  const isChecked = Boolean(checked[task.id])
                  return (
                    <li key={task.id}>
                      <label className="flex cursor-pointer items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggle(task.id)}
                          className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-[#CBD5E1] accent-[#0F766E]"
                        />
                        <span className="min-w-0">
                          <span
                            className={cn(
                              'block text-xs font-semibold leading-relaxed',
                              isChecked ? 'text-muted-foreground line-through' : 'text-foreground',
                            )}
                          >
                            {task.label}
                          </span>
                          {task.detail && (
                            <span className="mt-0.5 block text-[11px] font-medium text-muted-foreground">{task.detail}</span>
                          )}
                        </span>
                      </label>
                    </li>
                  )
                })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

export { evaluateTriage }
