'use client'

import { QRCodeSVG } from 'qrcode.react'
import { LogoMark } from './logo'
import { getAllConcerns, hasHighRiskFlag, type PassData } from '@/lib/pass-types'
import { buildShareUrl, getUrgencyMeta, useOrigin } from '@/lib/share-link'
import { buildSbar, buildSoap, buildTrajectory, buildFollowUpChecklist, buildSchoolReturnTemplate, getDosingReferences } from '@/lib/clinical'

const LABEL = 'font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#475569]'

export function ClinicalPrintSheet({ data }: { data: PassData }) {
  const origin = useOrigin()
  const shareUrl = origin ? buildShareUrl(data, origin) : ''
  const urgency = getUrgencyMeta(data.severity, data.redFlags)
  const allSymptoms = getAllConcerns(data)
  const flagged = hasHighRiskFlag(data.redFlags)
  const generated = [data.date, data.time].filter(Boolean).join(' · ')
  const patientName = data.patientName || 'Patient'
  const sbar = buildSbar(data)
  const soap = buildSoap(data)
  const trajectory = buildTrajectory(data)
  const followUp = buildFollowUpChecklist(data)
  const dosingRefs = getDosingReferences(data.weight).references
  const dosingRef = dosingRefs[0]
  const schoolTemplate = buildSchoolReturnTemplate(data)
  const followUpGroups = Array.from(new Set(followUp.map((item) => item.group)))

  return (
    <article
      aria-label="Printable Pediatric Clinical Intake Summary"
      className="print-sheet print-sheet-root mx-auto w-full max-w-[7.6in] bg-white font-sans text-[#0F172A]"
    >
      {/* Clinical Header */}
      <header className="flex items-start justify-between gap-4 border-b-2 border-[#0F172A] pb-3">
        <div className="flex items-center gap-3">
          <LogoMark className="size-10 shrink-0" />
          <div>
            <p className="text-lg font-extrabold leading-none tracking-tight text-[#0F172A]">
              PediTalk <span className="text-[#0F766E]">Clinical Handoff / Intake Summary</span>
            </p>
            <p className="mt-1 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#475569]">
              Patient-reported pediatric intake · not a legal medical record
            </p>
          </div>
        </div>
        <div className="text-right font-mono text-[10px] leading-relaxed text-[#0F172A]">
          <p className="text-xs font-extrabold tracking-wide">{data.passId}</p>
          <p className="tabular-nums">{generated || '—'}</p>
          <p className="text-[9px] uppercase tracking-[0.12em] text-[#475569]">Handoff Code · {data.passId}</p>
        </div>
      </header>

      {/* Triage banner */}
      <section
        className="print-avoid-break mt-3 flex items-center justify-between gap-4 rounded border border-l-4 px-3.5 py-2.5"
        style={{
          backgroundColor: urgency.level === 'High' ? '#FEF2F2' : urgency.level === 'Moderate' ? '#FFFBEB' : '#F0FDFA',
          borderColor: urgency.borderHex,
          borderLeftColor: urgency.borderHex,
        }}
      >
        <div className="flex flex-col gap-0.5">
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#475569]">Triage Status</p>
          <div className="flex items-center gap-2">
            <span
              className="inline-block rounded px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-white"
              style={{ backgroundColor: urgency.accentHex }}
            >
              {urgency.level === 'High' ? (flagged ? 'ER Triage · High' : 'High Urgency') : urgency.level === 'Moderate' ? 'Urgent · Moderate' : 'Routine'}
            </span>
            <p className="text-sm font-extrabold leading-none tabular-nums text-[#0F172A]">Impact {urgency.score}/10</p>
          </div>
        </div>
        <p className="max-w-[3in] text-right text-[10px] font-semibold leading-snug text-[#0F172A]">{urgency.hint}</p>
      </section>

      {flagged && (
        <section className="print-avoid-break mt-2.5 border border-[#B91C1C] bg-[#FEF2F2] px-3.5 py-2 text-[11px] font-bold text-[#7F1D1D]">
          ER TRIAGE WARNING: A high-risk safety flag is present. If there is trouble breathing, blue lips, a seizure, fainting, or the
          child is hard to wake, call 911 or go to the emergency department now. Do not wait for an appointment.
        </section>
      )}

      {/* Demographics */}
      <section className="print-avoid-break mt-3 grid grid-cols-4 gap-2 border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2.5">
        <div>
          <p className={LABEL}>Patient Name</p>
          <p className="mt-0.5 text-sm font-bold text-[#0F172A]">{patientName}</p>
        </div>
        <div>
          <p className={LABEL}>Age</p>
          <p className="mt-0.5 text-sm font-semibold text-[#0F172A]">{data.age || 'Not listed'}</p>
        </div>
        <div>
          <p className={LABEL}>Weight (Dosing)</p>
          <p className="mt-0.5 text-sm font-semibold tabular-nums text-[#0F172A]">{data.weight || 'Not listed'}</p>
        </div>
        <div>
          <p className={LABEL}>Submitted By</p>
          <p className="mt-0.5 text-sm font-semibold text-[#0F172A]">{data.relationship || 'Self / Teen'}</p>
        </div>
      </section>

      {/* Safety row */}
      <section className="print-avoid-break mt-2.5 grid grid-cols-3 gap-2">
        <div
          className="rounded border px-3 py-2"
          style={{
            borderColor: data.allergies ? '#B91C1C' : '#CBD5E1',
            backgroundColor: data.allergies ? '#FEF2F2' : '#FFFFFF',
          }}
        >
          <p className={LABEL} style={{ color: data.allergies ? '#991B1B' : '#475569' }}>Known Allergies</p>
          <p className="mt-0.5 text-xs font-bold text-[#0F172A]">{data.allergies || 'None reported'}</p>
        </div>
        <div className="rounded border border-[#CBD5E1] bg-white px-3 py-2">
          <p className={LABEL}>Latest Temperature</p>
          <p className="mt-0.5 text-xs font-semibold tabular-nums text-[#0F172A]">{data.temperature || 'Not measured'}</p>
        </div>
        <div className="rounded border border-[#CBD5E1] bg-white px-3 py-2">
          <p className={LABEL}>Meds / Home Care Tried</p>
          <p className="mt-0.5 text-xs font-semibold text-[#0F172A]">{data.medsTried || 'None reported'}</p>
        </div>
      </section>

      {data.vitals && (
        <section className="print-avoid-break mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 rounded border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2">
          <p className={LABEL}>Vitals / Habits</p>
          <p className="text-xs font-bold tabular-nums text-[#0F172A]">{data.vitals}</p>
        </section>
      )}

      {/* Presenting concerns + HPI */}
      <section className="print-avoid-break mt-2.5 rounded border border-[#CBD5E1] bg-white p-3">
        <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
          Presenting Concerns ({allSymptoms.length})
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {allSymptoms.map((symptom) => (
            <span
              key={symptom}
              className="rounded border border-[#99F6E4] bg-[#F0FDFA] px-2 py-0.5 text-[11px] font-semibold text-[#115E59]"
            >
              {symptom}
            </span>
          ))}
        </div>
        <p className="mt-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#475569]">
          History of Present Illness / In Patient&apos;s Own Words
        </p>
        <p className="mt-1 text-[12px] font-medium leading-relaxed text-[#0F172A]">
          {data.description || 'No additional narrative provided.'}
        </p>
        <dl className="mt-2.5 grid grid-cols-2 gap-2 border-t border-[#E2E8F0] pt-2 text-xs">
          <div>
            <dt className={LABEL}>Triggers / Worsens</dt>
            <dd className="mt-0.5 font-semibold text-[#0F172A]">{data.triggers || 'None noted'}</dd>
          </div>
          <div>
            <dt className={LABEL}>Helps / Relieves</dt>
            <dd className="mt-0.5 font-semibold text-[#0F172A]">{data.relievers || 'None noted'}</dd>
          </div>
        </dl>
      </section>

      {/* Trajectory */}
      <section className="print-avoid-break mt-2.5 rounded border border-[#CBD5E1] bg-white p-3">
        <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
          Symptom Trajectory
        </p>
        <dl className="mt-1.5 grid grid-cols-4 gap-2 text-xs">
          <div>
            <dt className={LABEL}>Onset</dt>
            <dd className="mt-0.5 font-bold tabular-nums text-[#0F172A]">{trajectory.onset}</dd>
          </div>
          <div>
            <dt className={LABEL}>Duration</dt>
            <dd className="mt-0.5 font-bold tabular-nums text-[#0F172A]">{trajectory.duration}</dd>
          </div>
          <div>
            <dt className={LABEL}>Trend</dt>
            <dd className="mt-0.5 font-bold text-[#0F172A]">{trajectory.trend}</dd>
          </div>
          <div>
            <dt className={LABEL}>Impact</dt>
            <dd className="mt-0.5 font-bold tabular-nums text-[#0F172A]">
              {trajectory.severity}/10 ({trajectory.urgencyLevel})
            </dd>
          </div>
        </dl>
        <ul className="mt-2 flex flex-col gap-1 border-t border-[#E2E8F0] pt-1.5 text-[11px]">
          {trajectory.milestones.map((item) => (
            <li key={item.label} className="text-[#0F172A]">
              <span className="font-bold">{item.label}:</span> {item.detail}
            </li>
          ))}
        </ul>
      </section>

      {/* Safety screening */}
      <section
        className="print-avoid-break mt-2.5 rounded border p-3"
        style={{
          borderColor: flagged ? '#B91C1C' : '#CBD5E1',
          backgroundColor: flagged ? '#FEF2F2' : '#F8FAFC',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#0F172A]">
            Associated Symptoms &amp; Safety Screening
          </p>
          {flagged && (
            <span className="rounded bg-[#B91C1C] px-2 py-0.5 font-mono text-[8.5px] font-bold uppercase tracking-wider text-white">
              ER Triage Flagged
            </span>
          )}
        </div>
        {data.redFlags?.length ? (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {data.redFlags.map((flag) => (
              <span key={flag} className="rounded border border-[#CBD5E1] bg-white px-2 py-0.5 text-[10.5px] font-semibold text-[#0F172A]">
                ✓ {flag}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-[11px] font-medium text-[#475569]">
            None of the listed associated symptoms or safety flags were checked.
          </p>
        )}
      </section>

      {/* Priority question */}
      <section className="print-avoid-break mt-2.5 rounded border border-[#CBD5E1] bg-white px-3.5 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
            Priority Question for the Clinician
          </p>
          {data.visitGoal && (
            <span className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-0.5 text-[10px] font-semibold text-[#0F172A]">
              Goal: {data.visitGoal}
            </span>
          )}
        </div>
        <p className="mt-1 text-[13px] font-bold leading-snug text-[#0F172A]">“{data.question}”</p>
        {data.extraQuestion && (
          <p className="mt-1 border-t border-[#E2E8F0] pt-1 text-[11px] font-medium text-[#0F172A]">
            Additional question: “{data.extraQuestion}”
          </p>
        )}
      </section>

      {/* SBAR + SOAP */}
      <div className="print-avoid-break mt-2.5 grid grid-cols-2 gap-2.5">
        <section className="rounded border border-[#CBD5E1] bg-white p-3">
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">SBAR Note</p>
          <div className="mt-1.5 flex flex-col gap-1 text-[10.5px] leading-snug text-[#0F172A]">
            <p><strong className="text-[#0F766E]">S:</strong> {sbar.situation}</p>
            <p><strong className="text-[#0F766E]">B:</strong> {sbar.background}</p>
            <p><strong className="text-[#0F766E]">A:</strong> {sbar.assessment}</p>
            <p><strong className="text-[#0F766E]">R:</strong> {sbar.request}</p>
          </div>
        </section>
        <section className="rounded border border-[#CBD5E1] bg-white p-3">
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">SOAP Note</p>
          <div className="mt-1.5 flex flex-col gap-1 text-[10.5px] leading-snug text-[#0F172A]">
            <p><strong className="text-[#0F766E]">S:</strong> {soap.subjective}</p>
            <p><strong className="text-[#0F766E]">O:</strong> {soap.objective}</p>
            <p><strong className="text-[#0F766E]">A:</strong> {soap.assessment}</p>
            <p><strong className="text-[#0F766E]">P:</strong> {soap.plan}</p>
          </div>
        </section>
      </div>

      {/* Follow-up checklist */}
      <section className="print-avoid-break mt-2.5 rounded border border-[#CBD5E1] bg-white p-3">
        <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
          Follow-Up &amp; Care Checklist
        </p>
        <div className="mt-1.5 grid grid-cols-2 gap-2.5">
          {followUpGroups.map((group) => (
            <div key={group}>
              <p className="text-[10px] font-bold text-[#0F172A]">{group}</p>
              <ul className="mt-1 flex flex-col gap-0.5 text-[10px] leading-snug text-[#0F172A]">
                {followUp
                  .filter((item) => item.group === group)
                  .map((item) => (
                    <li key={item.id} className="flex items-start gap-1.5">
                      <span className="mt-px inline-block size-2.5 shrink-0 border border-[#475569]" aria-hidden="true" />
                      <span>
                        {item.label}
                        {item.detail ? <span className="block text-[#475569]">{item.detail}</span> : null}
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* After-visit / school return template */}
      <section className="print-avoid-break mt-2.5 rounded border border-[#CBD5E1] bg-white p-3">
        <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
          After-Visit / School Return Template
        </p>
        <pre className="mt-1.5 whitespace-pre-wrap font-sans text-[10px] leading-relaxed text-[#0F172A]">{schoolTemplate}</pre>
      </section>

      {/* Weight-based dosing references */}
      {dosingRefs.length > 0 && (
        <section className="print-avoid-break mt-2.5 rounded border border-[#CBD5E1] bg-white p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
              Weight-Based Fever &amp; Medication Reference ({data.weight})
            </p>
            <p className="text-[8px] font-bold text-[#991B1B]">
              Confirm dose with your pediatrician/pharmacist. Not a prescription.
            </p>
          </div>
          <div className="mt-1.5 flex flex-col gap-1 text-[10px] leading-snug text-[#0F172A]">
            {dosingRefs.map((ref) => (
              <p key={ref.drug}>
                <strong>{ref.drug}:</strong> {ref.doseRange}
                {ref.volumeRange ? ` · ${ref.volumeRange}` : ''} · {ref.frequency} · {ref.maxDaily}
              </p>
            ))}
          </div>
          <p className="mt-1.5 border-t border-[#E2E8F0] pt-1 text-[10px] font-semibold text-[#0F172A]">
            Last Ibuprofen: 4 hrs ago · Last Acetaminophen: 6 hrs ago
          </p>
        </section>
      )}

      {/* Dosing + notes */}
      <section className="print-avoid-break mt-2.5 grid grid-cols-[1fr_1.85in] gap-2.5">
        <div className="flex flex-col rounded border border-[#CBD5E1] bg-white p-3">
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[#475569]">
            Clinician Notes / Care Plan
          </p>
          <div className="mt-2.5 flex flex-col gap-4">
            <div className="h-px bg-[#CBD5E1]" />
            <div className="h-px bg-[#CBD5E1]" />
            <div className="h-px bg-[#CBD5E1]" />
          </div>
          <p className="mt-2 font-mono text-[8.5px] text-[#475569]">
            Follow-up date / when to call back: ______________________________
          </p>
        </div>
        <div className="flex flex-col gap-1.5 rounded border border-[#CBD5E1] bg-[#F8FAFC] p-2.5">
          <div className="flex items-center gap-2.5">
            <div className="shrink-0 bg-white p-1">
              {shareUrl ? (
                <QRCodeSVG value={shareUrl} size={62} level="L" bgColor="#FFFFFF" fgColor="#0F172A" />
              ) : (
                <div className="size-[62px] bg-[#E2E8F0]" />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#0F172A]">Digital Handoff</p>
              <p className="mt-0.5 text-[8.5px] leading-snug text-[#475569]">Scan to open the read-only summary.</p>
            </div>
          </div>
          {dosingRef && (
            <p className="border-t border-[#E2E8F0] pt-1 text-[8px] leading-snug text-[#475569]">
              OTC reference ({data.weight}): {dosingRef.drug} {dosingRef.doseRange}, {dosingRef.frequency}. Confirm with clinician or
              pharmacist.
            </p>
          )}
        </div>
      </section>

      <footer className="mt-2.5 flex items-center justify-between gap-4 border-t border-[#CBD5E1] pt-2 text-[8.5px] text-[#475569]">
        <p>
          <strong className="text-[#0F172A]">Educational &amp; organizational tool only.</strong> Not medical advice, diagnosis, or triage
          clearance. In an emergency, call 911.
        </p>
        <p className="shrink-0 font-mono">PediTalk · {data.passId}</p>
      </footer>
    </article>
  )
}
