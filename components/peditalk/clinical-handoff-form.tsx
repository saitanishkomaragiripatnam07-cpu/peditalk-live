'use client'

import { getDosingReferences, buildSbar, buildSoap } from '@/lib/clinical'
import { evaluateRedFlagEngine } from '@/lib/clinical'
import { getAllConcerns, hasHighRiskFlag } from '@/lib/pass-types'
import type { PassData } from '@/lib/pass-types'
import { extractVitalMetrics } from '@/lib/vital-metrics'

const LABEL = 'text-[9px] font-bold uppercase tracking-[0.12em] text-[#475569]'
const SECTION_HEADING = 'text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0F172A]'

const DISCLAIMER =
  'Clinical intake summary prepared by caregiver/patient; verify all dosing and triage decisions with licensed clinician.'

function clean(value?: string): string {
  const trimmed = value?.trim()
  return trimmed ? trimmed : '—'
}

/**
 * Formal hospital/clinic physician intake form used for print output.
 * Pure white paper, sharp slate rules, concise clinician-grade blocks, one footer line.
 */
export function ClinicalHandoffForm({
  data,
  code,
  generatedAt,
}: {
  data: PassData
  code?: string
  generatedAt?: string
}) {
  const handoffCode = code || data.passId
  const generated = generatedAt || [data.date, data.time].filter(Boolean).join(' · ') || '—'
  const sbar = buildSbar(data)
  const soap = buildSoap(data)
  const engine = evaluateRedFlagEngine(data)
  const vitals = extractVitalMetrics(data)
  const concerns = getAllConcerns(data)
  const dosing = getDosingReferences(data.weight).references
  const flagged = hasHighRiskFlag(data.redFlags) || engine.level === 'emergency'
  const allergyText = data.allergies?.trim()
  const submittedBy = data.submittedBy || data.relationship || 'Self / Parent'
  const acuity =
    engine.level === 'emergency'
      ? 'EMERGENCY'
      : engine.level === 'urgent'
        ? 'URGENT'
        : engine.level === 'soon'
          ? 'SEE SOON'
          : 'ROUTINE'
  const acuityTone =
    engine.level === 'emergency'
      ? 'text-[#B91C1C]'
      : engine.level === 'urgent'
        ? 'text-[#B45309]'
        : engine.level === 'soon'
          ? 'text-[#0F766E]'
          : 'text-[#0F172A]'

  const triageCells = [
    { label: 'Acuity', value: acuity, tone: acuityTone },
    { label: 'HR', value: vitals.hr, tone: 'text-[#0F172A]' },
    { label: 'RR', value: vitals.rr, tone: 'text-[#0F172A]' },
    { label: 'Temp', value: vitals.temp, tone: 'text-[#0F172A]' },
    { label: 'SpO2', value: vitals.spo2, tone: 'text-[#0F172A]' },
    { label: 'Pain / Severity', value: vitals.severity, tone: 'text-[#0F172A]' },
  ]

  const sbarRows = [
    { key: 'S', label: 'Situation', value: sbar.situation },
    { key: 'B', label: 'Background', value: sbar.background },
    { key: 'A', label: 'Assessment', value: sbar.assessment },
    { key: 'R', label: 'Recommendation', value: sbar.request },
  ]
  const soapRows = [
    { key: 'S', label: 'Subjective', value: soap.subjective },
    { key: 'O', label: 'Objective / History', value: soap.objective },
    { key: 'A', label: 'Assessment / Trend', value: soap.assessment },
    { key: 'P', label: 'Plan / Requested Review', value: soap.plan },
  ]

  return (
    <article
      aria-label="Formal pediatric clinical handoff form"
      className="peditalk-handoff-form print-sheet print-avoid-break mx-auto w-full max-w-[7.6in] bg-white font-sans text-[#0F172A]"
    >
      {/* Formal clinical header */}
      <header className="flex items-start justify-between gap-5 border-b-2 border-[#0F172A] pb-3">
        <div className="min-w-0">
          <p className="text-[15px] font-extrabold uppercase leading-tight tracking-[0.06em] text-[#0F172A]">
            Pediatric Clinical Handoff Summary
          </p>
          <p className="mt-1.5 font-mono text-[10px] font-bold text-[#0F172A]">Handoff Code: {handoffCode}</p>
          <p className="font-mono text-[9.5px] text-[#475569]">Generated: {generated}</p>
          {flagged ? (
            <p className="mt-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.08em] text-[#B91C1C]">
              High-risk safety flag present
            </p>
          ) : null}
        </div>

        <table className="shrink-0 border-collapse text-left text-[10px]">
          <tbody>
            <tr>
              <th className={`${LABEL} border border-[#CBD5E1] px-2 py-1 align-top`}>Patient</th>
              <td className="border border-[#CBD5E1] px-2 py-1 text-[12px] font-extrabold text-[#0F172A]">
                {clean(data.patientName)}
              </td>
            </tr>
            <tr>
              <th className={`${LABEL} border border-[#CBD5E1] px-2 py-1 align-top`}>Age / DOB</th>
              <td className="border border-[#CBD5E1] px-2 py-1 font-semibold text-[#0F172A]">
                {[data.age?.trim(), data.dob?.trim()].filter(Boolean).join(' · ') || '—'}
              </td>
            </tr>
            <tr>
              <th className={`${LABEL} border border-[#CBD5E1] px-2 py-1 align-top`}>Weight</th>
              <td className="border border-[#CBD5E1] px-2 py-1 font-semibold tabular-nums text-[#0F172A]">
                {vitals.weightFull}
              </td>
            </tr>
            <tr>
              <th className={`${LABEL} border border-[#CBD5E1] px-2 py-1 align-top`}>Submitted By</th>
              <td className="border border-[#CBD5E1] px-2 py-1 font-semibold text-[#0F172A]">{submittedBy}</td>
            </tr>
            <tr>
              <th className={`${LABEL} border border-[#CBD5E1] px-2 py-1 align-top`}>Allergies</th>
              <td
                className={`border border-[#CBD5E1] px-2 py-1 font-extrabold ${
                  allergyText ? 'text-[#B91C1C]' : 'text-[#0F172A]'
                }`}
              >
                {allergyText ? `ALLERGIC: ${allergyText}` : 'None reported'}
              </td>
            </tr>
          </tbody>
        </table>
      </header>

      {/* 1. Triage & Vitals Strip */}
      <section className="mt-3">
        <h2 className={SECTION_HEADING}>1. Triage &amp; Vitals Strip</h2>
        <table className="mt-1.5 w-full table-fixed border-collapse">
          <tbody>
            <tr>
              {triageCells.map((cell) => (
                <td key={cell.label} className="border border-[#CBD5E1] px-2 py-1.5 align-top">
                  <p className={LABEL}>{cell.label}</p>
                  <p className={`mt-1 text-[13px] font-extrabold leading-none tabular-nums ${cell.tone}`}>
                    {cell.value}
                  </p>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
        {engine.reasons.length > 0 ? (
          <p className="mt-1 text-[9.5px] leading-snug text-[#0F172A]">
            <span className="font-extrabold">Triage triggers: </span>
            {engine.reasons.join(' ')}
          </p>
        ) : null}
      </section>

      {/* 2. Structured SBAR Summary */}
      <section className="mt-3">
        <h2 className={SECTION_HEADING}>2. Structured SBAR Summary</h2>
        <table className="mt-1.5 w-full border-collapse text-[10.5px] leading-snug">
          <tbody>
            {sbarRows.map((row) => (
              <tr key={row.key}>
                <th className="w-[1.35in] border border-[#CBD5E1] px-2 py-1 text-left align-top">
                  <span className="font-mono text-[11px] font-extrabold text-[#0F766E]">{row.key}</span>
                  <span className={`${LABEL} ml-1.5`}>{row.label}</span>
                </th>
                <td className="border border-[#CBD5E1] px-2 py-1 align-top font-medium text-[#0F172A]">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* 3. SOAP Clinical Note */}
      <section className="mt-3">
        <h2 className={SECTION_HEADING}>3. SOAP Clinical Note</h2>
        <table className="mt-1.5 w-full border-collapse text-[10.5px] leading-snug">
          <tbody>
            {soapRows.map((row) => (
              <tr key={row.key}>
                <th className="w-[1.35in] border border-[#CBD5E1] px-2 py-1 text-left align-top">
                  <span className="font-mono text-[11px] font-extrabold text-[#0F766E]">{row.key}</span>
                  <span className={`${LABEL} ml-1.5`}>{row.label}</span>
                </th>
                <td className="border border-[#CBD5E1] px-2 py-1 align-top font-medium text-[#0F172A]">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* 4. Medications, Allergies & Recent Dosing Log */}
      <section className="mt-3">
        <h2 className={SECTION_HEADING}>4. Medications, Allergies &amp; Recent Dosing Log</h2>
        <table className="mt-1.5 w-full border-collapse text-[10px] leading-snug">
          <thead>
            <tr>
              <th className="w-[1.55in] border border-[#CBD5E1] px-2 py-1 text-left">
                <span className={LABEL}>Medication / Category</span>
              </th>
              <th className="border border-[#CBD5E1] px-2 py-1 text-left">
                <span className={LABEL}>Weight-based range ({vitals.weightKg})</span>
              </th>
              <th className="w-[1.7in] border border-[#CBD5E1] px-2 py-1 text-left">
                <span className={LABEL}>Interval / Maximum</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-[#CBD5E1] px-2 py-1 align-top font-bold text-[#0F172A]">Allergies</td>
              <td
                colSpan={2}
                className={`border border-[#CBD5E1] px-2 py-1 align-top font-extrabold ${
                  allergyText ? 'text-[#B91C1C]' : 'text-[#0F172A]'
                }`}
              >
                {allergyText ? allergyText : 'None reported'}
              </td>
            </tr>
            {dosing.length > 0 ? (
              dosing.map((ref) => (
                <tr key={ref.drug}>
                  <td className="border border-[#CBD5E1] px-2 py-1 align-top font-bold text-[#0F172A]">{ref.drug}</td>
                  <td className="border border-[#CBD5E1] px-2 py-1 align-top text-[#0F172A]">
                    {ref.doseRange}
                    {ref.volumeRange ? ` · ${ref.volumeRange}` : ''}
                  </td>
                  <td className="border border-[#CBD5E1] px-2 py-1 align-top text-[#0F172A]">
                    {ref.frequency}
                    <span className="block font-semibold">{ref.maxDaily}</span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={3}
                  className="border border-[#CBD5E1] px-2 py-1 align-top font-semibold text-[#0F172A]"
                >
                  Weight not recorded. No weight-based reference ranges calculated.
                </td>
              </tr>
            )}
            <tr>
              <td className="border border-[#CBD5E1] px-2 py-1 align-top font-bold text-[#0F172A]">
                Home care / doses tried
              </td>
              <td colSpan={2} className="border border-[#CBD5E1] px-2 py-1 align-top text-[#0F172A]">
                {clean(data.medsTried)}
              </td>
            </tr>
            <tr>
              <td className="border border-[#CBD5E1] px-2 py-1 align-top font-bold text-[#0F172A]">
                Active medications
              </td>
              <td colSpan={2} className="border border-[#CBD5E1] px-2 py-1 align-top text-[#0F172A]">
                {clean(data.activeMeds)}
              </td>
            </tr>
            <tr>
              <td className="border border-[#CBD5E1] px-2 py-1 align-top font-bold text-[#0F172A]">
                Chronic conditions
              </td>
              <td colSpan={2} className="border border-[#CBD5E1] px-2 py-1 align-top text-[#0F172A]">
                {clean(data.conditions)}
              </td>
            </tr>
            <tr>
              <td className="border border-[#CBD5E1] px-2 py-1 align-top font-bold text-[#0F172A]">
                Presenting concerns
              </td>
              <td colSpan={2} className="border border-[#CBD5E1] px-2 py-1 align-top text-[#0F172A]">
                {concerns.length > 0 ? concerns.join(', ') : clean(data.concern)}
                {data.redFlags?.length ? (
                  <span className="block font-semibold">Safety flags: {data.redFlags.join(', ')}</span>
                ) : null}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* Signature / verification line */}
      <section className="mt-5 border-t border-[#CBD5E1] pt-3">
        <div className="flex flex-wrap items-end justify-between gap-6 text-[10.5px] font-semibold text-[#0F172A]">
          <p className="whitespace-nowrap">
            Reviewed by: <span className="inline-block w-[2.6in] border-b border-[#0F172A] align-bottom">&nbsp;</span>
          </p>
          <p className="whitespace-nowrap">
            Signature / credentials: <span className="inline-block w-[1.8in] border-b border-[#0F172A] align-bottom">&nbsp;</span>
          </p>
          <p className="whitespace-nowrap">
            Date/Time: <span className="inline-block w-[1.25in] border-b border-[#0F172A] align-bottom">&nbsp;</span>
          </p>
        </div>
      </section>

      <footer className="mt-3 border-t border-[#CBD5E1] pt-2">
        <p className="text-[8.5px] leading-snug text-[#475569]">{DISCLAIMER}</p>
      </footer>
    </article>
  )
}
