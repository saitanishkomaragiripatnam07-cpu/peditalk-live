'use client'

import { QRCodeSVG } from 'qrcode.react'
import { LogoMark } from './logo'
import { getAllConcerns, hasHighRiskFlag, type PassData } from '@/lib/pass-types'
import { buildShareUrl, getUrgencyMeta, useOrigin } from '@/lib/share-link'
import { buildSbar, getDosingReferences } from '@/lib/clinical'

export function ClinicalPrintSheet({ data }: { data: PassData }) {
  const origin = useOrigin()
  const shareUrl = origin ? buildShareUrl(data, origin) : ''
  const urgency = getUrgencyMeta(data.severity, data.redFlags)
  const allSymptoms = getAllConcerns(data)
  const flagged = hasHighRiskFlag(data.redFlags)
  const generated = [data.date, data.time].filter(Boolean).join(' · ')
  const patientName = data.patientName || 'Patient'
  const sbar = buildSbar(data)
  const dosingRef = getDosingReferences(data.weight).references[0]

  return (
    <article
      aria-label="Printable Pediatric Checkup Pass"
      className="mx-auto w-full max-w-[7.6in] bg-white font-sans text-[#111827]"
    >
      {/* Clinic Letterhead Header */}
      <header className="flex items-start justify-between gap-4 border-b-2 border-[#111827] pb-3">
        <div className="flex items-center gap-3">
          <LogoMark className="size-10 shrink-0" />
          <div>
            <p className="text-xl font-extrabold leading-none tracking-tight text-[#111827]">
              Pedi<span className="text-[#059669]">Talk</span>
            </p>
            <p className="mt-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#5B6170]">
              Pediatric Pre-Visit Clinical Intake Pass
            </p>
          </div>
        </div>
        <div className="text-right font-mono text-[10px] leading-relaxed text-[#374151]">
          <p className="text-xs font-extrabold tracking-wide text-[#111827]">{data.passId}</p>
          <p>{generated}</p>
          <p className="uppercase tracking-[0.14em] text-[#6B7280]">Patient-Reported Summary</p>
        </div>
      </header>

      {/* UNMISTAKABLE COLOR-CODED URGENCY BANNER */}
      <section
        className="print-avoid-break mt-3.5 flex items-center justify-between gap-4 rounded-xl border-2 px-4 py-3"
        style={{
          backgroundColor: urgency.softHex,
          borderColor: urgency.borderHex,
          borderLeftWidth: '8px',
        }}
      >
        <div className="flex flex-col gap-0.5">
          <p
            className="font-mono text-[9.5px] font-bold uppercase tracking-[0.2em]"
            style={{ color: urgency.accentHex }}
          >
            Triage / Situation Urgency
          </p>
          <div className="flex items-center gap-2.5">
            <span
              className="inline-block rounded-md px-2.5 py-0.5 font-mono text-xs font-extrabold uppercase tracking-wider"
              style={{
                backgroundColor: urgency.accentHex,
                color: urgency.level === 'Moderate' ? '#111827' : '#FFFFFF',
              }}
            >
              {urgency.level}
            </span>
            <p className="text-xl font-extrabold leading-none tracking-tight text-[#111827]">
              Impact Score: {urgency.score} / 10
            </p>
          </div>
        </div>
        <p className="max-w-[2.9in] text-right text-[11px] font-semibold leading-snug text-[#1F2937]">
          {urgency.hint}
        </p>
      </section>

      {/* Patient Demographics Strip */}
      <section className="print-avoid-break mt-3 grid grid-cols-4 gap-2 rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] px-4 py-2.5">
        <div>
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#6B7280]">Patient Name</p>
          <p className="mt-0.5 text-sm font-extrabold text-[#111827]">{patientName}</p>
        </div>
        <div>
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#6B7280]">Age</p>
          <p className="mt-0.5 text-sm font-bold text-[#111827]">{data.age || 'Not listed'}</p>
        </div>
        <div>
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#6B7280]">Weight (Dosing)</p>
          <p className="mt-0.5 text-sm font-bold text-[#111827]">{data.weight || 'Not listed'}</p>
        </div>
        <div>
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#6B7280]">Submitted By</p>
          <p className="mt-0.5 text-sm font-bold text-[#111827]">{data.relationship || 'Self / Teen'}</p>
        </div>
      </section>

      {/* Safety Alert Row: Allergies, Temp, Meds */}
      <section className="print-avoid-break mt-3 grid grid-cols-3 gap-2">
        <div
          className="rounded-xl border px-3 py-2"
          style={{
            borderColor: data.allergies ? '#DC2626' : '#E5E7EB',
            backgroundColor: data.allergies ? '#FEF2F2' : '#FFFFFF',
          }}
        >
          <p
            className="font-mono text-[9px] font-bold uppercase tracking-[0.16em]"
            style={{ color: data.allergies ? '#B91C1C' : '#6B7280' }}
          >
            Known Allergies
          </p>
          <p className="mt-0.5 text-xs font-extrabold text-[#111827]">
            {data.allergies || 'None reported'}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2">
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#6B7280]">
            Latest Temperature
          </p>
          <p className="mt-0.5 text-xs font-bold text-[#111827]">
            {data.temperature || 'Not measured'}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white px-3 py-2">
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#6B7280]">
            Meds / Home Care Tried
          </p>
          <p className="mt-0.5 text-xs font-bold text-[#111827]">
            {data.medsTried || 'None reported'}
          </p>
        </div>
      </section>

      {/* Presenting Concerns + Narrative */}
      <section className="print-avoid-break mt-3 rounded-xl border border-[#D1D5DB] bg-white p-3.5">
        <p className="font-mono text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#059669]">
          Presenting Concerns ({allSymptoms.length})
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {allSymptoms.map((symptom) => (
            <span
              key={symptom}
              className="rounded-md border border-[#059669]/40 bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-bold text-[#065F46]"
            >
              {symptom}
            </span>
          ))}
        </div>
        <p className="mt-3 font-mono text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#6B7280]">
          History of Present Illness / In Patient&apos;s Own Words
        </p>
        <p className="mt-1 text-[13px] font-medium leading-relaxed text-[#111827]">
          {data.description || 'No additional narrative provided.'}
        </p>
      </section>

      {/* Timeline / Course / Triggers / Relievers */}
      <section className="print-avoid-break mt-3 grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-[#D1D5DB] bg-white p-3">
          <p className="font-mono text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#6B7280]">
            Timeline &amp; Symptom Course
          </p>
          <dl className="mt-1.5 grid grid-cols-2 gap-2 text-xs">
            <div>
              <dt className="text-[10px] font-semibold text-[#6B7280]">Duration</dt>
              <dd className="font-bold text-[#111827]">{data.duration}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold text-[#6B7280]">Pattern / Trend</dt>
              <dd className="font-bold text-[#111827]">{data.course || 'Not specified'}</dd>
            </div>
          </dl>
        </div>
        <div className="rounded-xl border border-[#D1D5DB] bg-white p-3">
          <p className="font-mono text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#6B7280]">
            Modifying Factors
          </p>
          <dl className="mt-1.5 grid grid-cols-2 gap-2 text-xs">
            <div>
              <dt className="text-[10px] font-semibold text-[#6B7280]">Triggers / Worsens</dt>
              <dd className="font-semibold text-[#111827]">{data.triggers || 'None noted'}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold text-[#6B7280]">Helps / Relieves</dt>
              <dd className="font-semibold text-[#111827]">{data.relievers || 'None noted'}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Associated Safety / Red-Flag Screening */}
      <section
        className="print-avoid-break mt-3 rounded-xl border p-3"
        style={{
          borderColor: flagged ? '#DC2626' : '#D1D5DB',
          backgroundColor: flagged ? '#FEF2F2' : '#FAF8F5',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <p
            className="font-mono text-[9.5px] font-bold uppercase tracking-[0.18em]"
            style={{ color: flagged ? '#B91C1C' : '#374151' }}
          >
            Associated Symptoms &amp; Safety Screening
          </p>
          {flagged && (
            <span className="rounded bg-[#DC2626] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white">
              Attention Flagged
            </span>
          )}
        </div>
        {data.redFlags?.length ? (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {data.redFlags.map((flag) => (
              <span
                key={flag}
                className="rounded-md border border-[#111827]/20 bg-white px-2 py-0.5 text-[11px] font-bold text-[#111827]"
              >
                ✓ {flag}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-xs font-medium text-[#4B5563]">
            None of the listed associated symptoms or safety flags were checked.
          </p>
        )}
      </section>

      {/* Priority Question & Visit Goal */}
      <section
        className="print-avoid-break mt-3 rounded-xl border-2 px-4 py-3"
        style={{ borderColor: '#F97316', backgroundColor: '#FFF7ED' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#C2410C]">
            Priority Question for the Doctor
          </p>
          {data.visitGoal && (
            <span className="rounded-full border border-[#F97316]/50 bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#9A3412]">
              Goal: {data.visitGoal}
            </span>
          )}
        </div>
        <p className="mt-1 text-[15px] font-extrabold leading-snug text-[#111827]">
          “{data.question}”
        </p>
        {data.extraQuestion && (
          <p className="mt-1.5 border-t border-[#FDBA74] pt-1.5 text-xs font-semibold text-[#374151]">
            Additional question: “{data.extraQuestion}”
          </p>
        )}
      </section>

      {/* Doctor-Ready SBAR Script */}
      <section className="print-avoid-break mt-3 rounded-xl border border-[#059669]/35 bg-[#ECFDF5]/60 p-3.5">
        <p className="font-mono text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#047857]">
          Doctor-Ready 30-Second SBAR Script
        </p>
        <div className="mt-1.5 flex flex-col gap-1.5 text-[11.5px] leading-snug text-[#111827]">
          <p><strong className="font-mono text-[10px] text-[#047857]">S:</strong> {sbar.situation}</p>
          <p><strong className="font-mono text-[10px] text-[#047857]">B:</strong> {sbar.background}</p>
          <p><strong className="font-mono text-[10px] text-[#047857]">A:</strong> {sbar.assessment}</p>
          <p><strong className="font-mono text-[10px] text-[#047857]">R:</strong> {sbar.request}</p>
        </div>
        {(dosingRef || data.vitals || (data.pinnedQuestions && data.pinnedQuestions.length > 0)) && (
          <div className="mt-2 flex flex-col gap-1 border-t border-[#059669]/20 pt-1.5 text-[10.5px] leading-snug text-[#374151]">
            {dosingRef && (
              <p>
                <strong>Weight-based OTC reference ({data.weight}):</strong> {dosingRef.drug} {dosingRef.doseRange}, {dosingRef.frequency}; {dosingRef.maxDaily}. Confirm with clinician/pharmacist.
              </p>
            )}
            {data.vitals && (
              <p>
                <strong>Vitals:</strong> {data.vitals}
              </p>
            )}
            {data.pinnedQuestions && data.pinnedQuestions.length > 0 && (
              <p>
                <strong>Pinned questions:</strong> {data.pinnedQuestions.join(' · ')}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Clinician Notes & Digital QR Footer */}
      <section className="print-avoid-break mt-3 grid grid-cols-[1fr_1.95in] gap-3">
        <div className="flex flex-col rounded-xl border border-[#D1D5DB] bg-white p-3">
          <p className="font-mono text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#6B7280]">
            Clinician Notes / Care Plan
          </p>
          <div className="mt-3 flex flex-1 flex-col justify-between gap-4">
            <div className="h-px bg-[#E5E7EB]" />
            <div className="h-px bg-[#E5E7EB]" />
            <div className="h-px bg-[#E5E7EB]" />
          </div>
          <p className="mt-2 font-mono text-[9px] text-[#6B7280]">
            Follow-up / When to call back: ____________________________
          </p>
        </div>

        <div className="flex items-center gap-2.5 rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] p-2.5">
          <div className="shrink-0 rounded-lg bg-white p-1">
            {shareUrl ? (
              <QRCodeSVG value={shareUrl} size={66} level="L" bgColor="#FFFFFF" fgColor="#111827" />
            ) : (
              <div className="size-[66px] bg-[#E5E7EB]" />
            )}
          </div>
          <div className="min-w-0">
            <p className="font-mono text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#111827]">
              Digital Pass
            </p>
            <p className="mt-0.5 text-[9.5px] leading-snug text-[#4B5563]">
              Scan to open the clean read-only summary online.
            </p>
          </div>
        </div>
      </section>

      {/* Legal Disclaimer Footer */}
      <footer className="mt-3 flex items-center justify-between gap-4 border-t border-[#E5E7EB] pt-2 text-[9px] text-[#6B7280]">
        <p>
          <strong className="text-[#374151]">Educational &amp; organizational tool only.</strong> Not medical advice,
          diagnosis, or triage clearance. In an emergency, call 911.
        </p>
        <p className="shrink-0 font-mono">PediTalk · {data.passId}</p>
      </footer>
    </article>
  )
}
