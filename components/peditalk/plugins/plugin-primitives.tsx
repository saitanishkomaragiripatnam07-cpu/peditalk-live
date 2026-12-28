import type { ReactNode } from 'react'
import type { PassData } from '@/lib/pass-types'
import { extractVitalMetrics } from '@/lib/vital-metrics'
import { cn } from '@/lib/utils'

/** Shared visual shell for every clinical plug-in: white surface, crisp border, generous spacing. */
export function PluginShell({
  children,
  className,
  label,
  role,
}: {
  children: ReactNode
  className?: string
  label?: string
  role?: 'alert' | 'status' | 'note'
}) {
  return (
    <section
      aria-label={label}
      role={role}
      className={cn('print-avoid-break overflow-hidden rounded-md border border-[#E2E8F0] bg-white', className)}
    >
      {children}
    </section>
  )
}

/** Prominent plug-in header with an 18–20px title, teal icon tile, and optional right slot. */
export function PluginHeader({
  icon,
  title,
  subtitle,
  right,
}: {
  icon?: ReactNode
  title: ReactNode
  subtitle?: ReactNode
  right?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-4 sm:px-6 sm:py-5">
      <div className="flex min-w-0 items-start gap-3">
        {icon ? (
          <span
            className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-md bg-[#F0FDFA] text-[#0F766E]"
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
        <div className="min-w-0">
          <h3 className="text-lg font-bold leading-tight tracking-tight text-[#0F172A] sm:text-xl">{title}</h3>
          {subtitle ? (
            <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#475569]">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {right ? <div className="flex flex-wrap items-center gap-2">{right}</div> : null}
    </div>
  )
}

const METRIC_TONES = {
  default: 'text-[#0F172A]',
  teal: 'text-[#0F766E]',
  danger: 'text-[#B91C1C]',
  warning: 'text-[#B45309]',
} as const

/** Large tabular clinical metric for use inside a <dl>. */
export function Metric({
  label,
  value,
  hint,
  tone = 'default',
  className,
}: {
  label: ReactNode
  value: ReactNode
  hint?: ReactNode
  tone?: keyof typeof METRIC_TONES
  className?: string
}) {
  return (
    <div className={cn('min-w-0', className)}>
      <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#475569]">{label}</dt>
      <dd className={cn('mt-1.5 text-xl font-extrabold leading-none tabular-nums sm:text-2xl', METRIC_TONES[tone])}>
        {value}
      </dd>
      {hint ? <p className="mt-1 text-[11px] font-semibold text-[#475569]">{hint}</p> : null}
    </div>
  )
}

/** Scannable Age / Weight / Temp / HR / RR / SpO2 / Severity strip for workspace and handoff headers. */
export function PassMetricsStrip({ data, className }: { data: PassData; className?: string }) {
  const m = extractVitalMetrics(data)
  const severityTone = m.severityLevel === 'High' ? 'danger' : m.severityLevel === 'Moderate' ? 'warning' : 'teal'
  return (
    <dl
      className={cn(
        'grid grid-cols-2 gap-px border-y border-[#E2E8F0] bg-[#E2E8F0] sm:grid-cols-4 lg:grid-cols-7',
        className,
      )}
    >
      <div className="bg-white px-4 py-4 sm:px-5">
        <Metric label="Age" value={m.age} />
      </div>
      <div className="bg-white px-4 py-4 sm:px-5">
        <Metric label="Weight" value={m.weightKg} hint={m.weightLbs || undefined} />
      </div>
      <div className="bg-white px-4 py-4 sm:px-5">
        <Metric label="Temp" value={m.temp} />
      </div>
      <div className="bg-white px-4 py-4 sm:px-5">
        <Metric label="HR" value={m.hr} />
      </div>
      <div className="bg-white px-4 py-4 sm:px-5">
        <Metric label="RR" value={m.rr} />
      </div>
      <div className="bg-white px-4 py-4 sm:px-5">
        <Metric label="SpO2" value={m.spo2} tone={m.spo2 !== '—' && parseInt(m.spo2, 10) < 92 ? 'danger' : 'default'} />
      </div>
      <div className="bg-white px-4 py-4 sm:px-5">
        <Metric label="Severity" value={m.severity} hint={m.severityLevel} tone={severityTone} />
      </div>
    </dl>
  )
}
