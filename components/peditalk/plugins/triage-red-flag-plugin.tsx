'use client'

import { AlertTriangle, CheckCircle2, ShieldAlert, Siren } from 'lucide-react'
import { evaluateRedFlagEngine, evaluateTriageForPass, type RedFlagCategory } from '@/lib/clinical'
import type { PassData } from '@/lib/pass-types'
import type { Language } from '@/lib/spanish'
import { cn } from '@/lib/utils'

const CATEGORY_ORDER: RedFlagCategory[] = ['Airway', 'Breathing', 'Perfusion', 'Neuro']

const CATEGORY_ES: Record<RedFlagCategory, string> = {
  Airway: 'Vía aérea',
  Breathing: 'Respiración',
  Perfusion: 'Perfusión',
  Neuro: 'Neurológico',
}

/**
 * Triage & Red-Flag Engine plug-in.
 * Reads the active pass/intake, escalates airway/breathing/perfusion/neuro flags,
 * and lists the exact trigger reasons for the escalation.
 */
export function TriageRedFlagPlugin({
  data,
  lang = 'en',
  className,
}: {
  data: PassData
  lang?: Language
  className?: string
}) {
  const es = lang === 'es'
  const engine = evaluateRedFlagEngine(data)
  const base = evaluateTriageForPass(data)
  const emergency = engine.level === 'emergency'
  const urgent = engine.level === 'urgent'
  const soon = engine.level === 'soon'
  const active = emergency || urgent
  const escalated = engine.level !== base.level

  if (!active && !soon) {
    return (
      <section
        className={cn(
          'print-avoid-break w-full rounded-md border border-[#E2E8F0] bg-white px-4 py-3',
          className,
        )}
        aria-label="Triage and red-flag engine"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F172A]">
            <CheckCircle2 className="size-4 text-[#0F766E]" aria-hidden="true" />
            {es ? 'Motor de triaje: sin señales de emergencia' : 'Triage & red-flag engine: no emergency triggers'}
          </p>
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#475569]">
            {es ? 'Nivel' : 'Level'}: {engine.level}
          </span>
        </div>
        {engine.reasons.length > 0 && (
          <ul className="mt-1.5 flex flex-col gap-0.5 text-[11px] font-medium leading-relaxed text-[#475569]">
            {engine.reasons.map((reason) => (
              <li key={reason}>• {reason}</li>
            ))}
          </ul>
        )}
      </section>
    )
  }

  return (
    <section
      role="alert"
      aria-label="Triage and red-flag engine"
      className={cn(
        'print-avoid-break w-full overflow-hidden rounded-md border border-l-4',
        emergency
          ? 'border-[#FCA5A5] border-l-[#B91C1C] bg-[#FEF2F2] text-[#7F1D1D]'
          : urgent
            ? 'border-[#FCD34D] border-l-[#B45309] bg-[#FFFBEB] text-[#78350F]'
            : 'border-[#E2E8F0] border-l-[#0F766E] bg-white text-[#0F172A]',
        className,
      )}
    >
      <div className="flex items-start gap-3 px-4 py-3.5">
        <span
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-md',
            emergency ? 'bg-[#B91C1C] text-white' : urgent ? 'bg-[#B45309] text-white' : 'bg-[#F0FDFA] text-[#0F766E]',
          )}
          aria-hidden="true"
        >
          {emergency ? <Siren className="size-5" /> : urgent ? <AlertTriangle className="size-5" /> : <ShieldAlert className="size-5" />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                'rounded px-1.5 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-[0.1em]',
                emergency ? 'bg-[#B91C1C] text-white' : urgent ? 'bg-[#B45309] text-white' : 'bg-[#F0FDFA] text-[#0F766E]',
              )}
            >
              {emergency
                ? es
                  ? 'Emergencia'
                  : 'Emergency'
                : urgent
                  ? es
                    ? 'Urgente — hoy'
                    : 'Urgent — same day'
                  : es
                    ? 'Ver pronto'
                    : 'See soon'}
            </span>
            {escalated && (
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.1em]">
                {es ? 'Escalado automáticamente' : 'Auto-escalated'} · {base.level} → {engine.level}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm font-extrabold leading-snug">{engine.label}</p>
          <p className="mt-0.5 text-xs font-semibold leading-relaxed">{engine.advice}</p>

          {engine.triggers.length > 0 && (
            <div className="mt-2.5">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] opacity-80">
                {es ? 'Disparadores exactos' : 'Exact trigger reasons'}
              </p>
              <ul className="mt-1 flex flex-col gap-1">
                {CATEGORY_ORDER.filter((cat) => engine.triggers.some((trigger) => trigger.category === cat)).map((category) => (
                  <li key={category} className="text-xs leading-snug">
                    <span className="mr-1.5 inline-block min-w-[74px] font-mono text-[10px] font-extrabold uppercase tracking-[0.08em]">
                      {es ? CATEGORY_ES[category] : category}
                    </span>
                    {engine.triggers
                      .filter((trigger) => trigger.category === category)
                      .map((trigger) => `${trigger.label}: ${trigger.detail}`)
                      .join(' ')}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {engine.reasons.length > 0 && (
            <ul className="mt-2 flex flex-col gap-0.5 border-t border-current/15 pt-2 text-[11px] font-medium leading-relaxed">
              {engine.reasons.slice(0, 5).map((reason) => (
                <li key={reason}>• {reason}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
