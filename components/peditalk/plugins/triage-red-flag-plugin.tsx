'use client'

import { AlertTriangle, CheckCircle2, ShieldAlert, Siren } from 'lucide-react'
import { evaluateRedFlagEngine, evaluateTriageForPass, type RedFlagCategory } from '@/lib/clinical'
import { getUrgencyMeta } from '@/lib/share-link'
import type { PassData } from '@/lib/pass-types'
import type { Language } from '@/lib/spanish'
import { cn } from '@/lib/utils'
import { Metric, PluginHeader, PluginShell } from './plugin-primitives'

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
  const meta = getUrgencyMeta(data.severity, data.redFlags)
  const emergency = engine.level === 'emergency'
  const urgent = engine.level === 'urgent'
  const soon = engine.level === 'soon'
  const active = emergency || urgent
  const escalated = engine.level !== base.level

  const acuityLabel = emergency
    ? es
      ? 'Emergencia'
      : 'Emergency'
    : urgent
      ? es
        ? 'Urgente — hoy'
        : 'Urgent — same day'
      : soon
        ? es
          ? 'Ver pronto'
          : 'See soon'
        : es
          ? 'Rutina'
          : 'Routine'

  const acuityTone = emergency ? 'danger' : urgent ? 'warning' : soon ? 'teal' : 'teal'
  const badgeClass = emergency
    ? 'bg-[#B91C1C] text-white'
    : urgent
      ? 'bg-[#B45309] text-white'
      : 'bg-[#F0FDFA] text-[#0F766E]'

  return (
    <PluginShell
      label="Triage and red-flag engine"
      role={active ? 'alert' : undefined}
      className={cn('print-avoid-break', className)}
    >
      <PluginHeader
        icon={emergency ? <Siren className="size-5" /> : urgent ? <AlertTriangle className="size-5" /> : <ShieldAlert className="size-5" />}
        title={es ? 'Motor de triaje y señales de alerta' : 'Triage & Red-Flag Engine'}
        subtitle={
          es
            ? 'Vía aérea · Respiración · Perfusión · Neurológico'
            : 'Airway · Breathing · Perfusion · Neuro auto-escalation'
        }
        right={
          <span className={cn('rounded-md px-3 py-1.5 font-mono text-[11px] font-extrabold uppercase tracking-[0.1em]', badgeClass)}>
            {acuityLabel}
          </span>
        }
      />

      <dl className="grid grid-cols-2 gap-px border-b border-[#E2E8F0] bg-[#E2E8F0] sm:grid-cols-4">
        <div className="bg-white px-5 py-4">
          <Metric
            label={es ? 'Nivel de atención' : 'Acuity level'}
            value={acuityLabel}
            tone={acuityTone}
          />
        </div>
        <div className="bg-white px-5 py-4">
          <Metric label={es ? 'Puntuación de gravedad' : 'Severity score'} value={`${meta.score}/10`} />
        </div>
        <div className="bg-white px-5 py-4">
          <Metric
            label={es ? 'Disparadores exactos' : 'Exact triggers'}
            value={engine.triggers.length}
            hint={es ? 'reglas activadas' : 'rules fired'}
          />
        </div>
        <div className="bg-white px-5 py-4">
          <Metric
            label={es ? 'Escalado automático' : 'Auto-escalation'}
            value={escalated ? (es ? 'Sí' : 'Yes') : es ? 'No' : 'No'}
            hint={escalated ? `${base.level} → ${engine.level}` : engine.level}
            tone={escalated ? 'warning' : 'default'}
          />
        </div>
      </dl>

      {!active && !soon ? (
        <div className="px-5 py-5 sm:px-6">
          <p className="flex items-start gap-2 text-base font-bold text-[#0F172A]">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#0F766E]" aria-hidden="true" />
            {es ? 'Sin señales de emergencia detectadas' : 'No emergency triggers detected'}
          </p>
          {engine.reasons.length > 0 && (
            <ul className="mt-2.5 flex flex-col gap-1 text-sm font-medium leading-relaxed text-[#475569]">
              {engine.reasons.map((reason) => (
                <li key={reason}>• {reason}</li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div className="px-5 py-5 sm:px-6">
          <p
            className={cn(
              'text-xl font-extrabold leading-snug tracking-tight',
              emergency ? 'text-[#991B1B]' : urgent ? 'text-[#78350F]' : 'text-[#0F172A]',
            )}
          >
            {engine.label}
          </p>
          <p className={cn('mt-1.5 text-sm font-semibold leading-relaxed', emergency ? 'text-[#7F1D1D]' : urgent ? 'text-[#78350F]' : 'text-[#475569]')}>
            {engine.advice}
          </p>

          {engine.triggers.length > 0 && (
            <div className="mt-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#475569]">
                {es ? 'Disparadores exactos' : 'Exact trigger reasons'}
              </p>
              <ul className="mt-2 flex flex-col divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
                {CATEGORY_ORDER.filter((cat) => engine.triggers.some((trigger) => trigger.category === cat)).map((category) => (
                  <li key={category} className="flex items-start gap-3 py-3">
                    <span className="mt-0.5 inline-flex w-[86px] shrink-0 items-center justify-center rounded bg-[#F8FAFC] px-2 py-1 font-mono text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#0F766E]">
                      {es ? CATEGORY_ES[category] : category}
                    </span>
                    <div className="min-w-0">
                      {engine.triggers
                        .filter((trigger) => trigger.category === category)
                        .map((trigger) => (
                          <p key={trigger.label} className="text-sm leading-snug text-[#0F172A]">
                            <span className="font-bold">{trigger.label}:</span>{' '}
                            <span className="font-medium text-[#475569]">{trigger.detail}</span>
                          </p>
                        ))}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {engine.reasons.length > 0 && (
            <div className="mt-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#475569]">
                {es ? 'Razones clínicas' : 'Clinical reasons'}
              </p>
              <ul className="mt-1.5 flex flex-col gap-1 text-sm font-medium leading-relaxed text-[#0F172A]">
                {engine.reasons.slice(0, 5).map((reason) => (
                  <li key={reason}>• {reason}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </PluginShell>
  )
}
