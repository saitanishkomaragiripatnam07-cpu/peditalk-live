'use client'

import { QRCodeSVG } from 'qrcode.react'
import { AlertTriangle, ShieldAlert, Wind } from 'lucide-react'
import { LogoMark } from './logo'
import { getAllConcerns, hasHighRiskFlag, type PassData } from '@/lib/pass-types'
import { buildShareUrl, getUrgencyMeta, useOrigin } from '@/lib/share-link'
import { cn } from '@/lib/utils'

function looksLike(text: string | undefined, pattern: RegExp) {
  return Boolean(text && pattern.test(text))
}

/**
 * Caregiver / school / camp / coach card: condensed allergies, inhaler or EpiPen
 * needs, emergency red flags, and a QR to the full summary. Educational, not a
 * legal clearance form.
 */
export function SchoolPassCard({ data, className }: { data: PassData; className?: string }) {
  const origin = useOrigin()
  const shareUrl = origin ? buildShareUrl(data, origin) : ''
  const urgency = getUrgencyMeta(data.severity, data.redFlags)
  const concerns = getAllConcerns(data)
  const flagged = hasHighRiskFlag(data.redFlags)
  const combined = `${data.conditions ?? ''} ${data.medsTried ?? ''} ${data.allergies ?? ''}`
  const needsInhaler = looksLike(combined, /inhaler|asthma|albuterol|wheez/i)
  const needsEpipen = looksLike(combined, /epi|anaphyl|peanut|bee sting|severe allergy/i)
  const hasAllergy = Boolean(data.allergies && !/^none\b|^no\b/i.test(data.allergies.trim()))
  const redFlags = data.redFlags?.length ? data.redFlags : ['Trouble breathing', 'Swelling of face or throat', 'Passing out']

  return (
    <div
      className={cn(
        'flex w-full max-w-sm flex-col gap-3 rounded-[1.75rem] border-2 border-foreground/15 bg-card p-5 text-foreground shadow-xl shadow-foreground/5',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <LogoMark className="size-8 rounded-xl" />
          <div>
            <p className="font-mono text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-coral">
              School / Camp / Coach Pass
            </p>
            <p className="text-lg font-extrabold leading-tight tracking-tight">{data.patientName || 'Patient'}</p>
            <p className="text-xs font-semibold text-muted-foreground">
              {[data.age ? `Age ${data.age}` : null, data.weight || null, data.relationship || null].filter(Boolean).join(' · ')}
            </p>
          </div>
        </div>
        <span
          className={cn(
            'rounded-full px-2.5 py-1 font-mono text-[9px] font-extrabold uppercase tracking-wider',
            flagged ? 'bg-red-600 text-white' : urgency.level === 'Moderate' ? 'bg-amber-400 text-foreground' : 'bg-primary/12 text-primary',
          )}
        >
          {urgency.shortLabel}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {concerns.map((item) => (
          <span key={item} className="rounded-lg bg-secondary px-2.5 py-1 text-xs font-bold">
            {item}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div
          className={cn(
            'rounded-2xl border p-3',
            hasAllergy ? 'border-red-500/45 bg-red-50 text-red-950' : 'border-border bg-background',
          )}
        >
          <p className="flex items-center gap-1 font-mono text-[9px] font-extrabold uppercase tracking-widest opacity-75">
            <ShieldAlert className="size-3" aria-hidden="true" />
            Allergies
          </p>
          <p className="mt-1 text-sm font-extrabold leading-snug">{hasAllergy ? data.allergies : 'None reported'}</p>
        </div>
        <div className="rounded-2xl border border-border bg-background p-3">
          <p className="flex items-center gap-1 font-mono text-[9px] font-extrabold uppercase tracking-widest text-muted-foreground">
            <Wind className="size-3" aria-hidden="true" />
            Rescue needs
          </p>
          <div className="mt-1 flex flex-wrap gap-1">
            <span className={cn('rounded-md px-1.5 py-0.5 text-[11px] font-extrabold', needsInhaler ? 'bg-coral text-coral-foreground' : 'bg-secondary text-muted-foreground')}>
              Inhaler {needsInhaler ? '· YES' : '· no'}
            </span>
            <span className={cn('rounded-md px-1.5 py-0.5 text-[11px] font-extrabold', needsEpipen ? 'bg-coral text-coral-foreground' : 'bg-secondary text-muted-foreground')}>
              EpiPen {needsEpipen ? '· YES' : '· no'}
            </span>
          </div>
        </div>
      </div>

      {data.conditions && (
        <p className="text-xs font-semibold leading-snug">
          <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-muted-foreground">Conditions: </span>
          {data.conditions}
        </p>
      )}

      <div className="rounded-2xl border border-red-500/40 bg-red-50 p-3 text-red-950">
        <p className="flex items-center gap-1.5 font-mono text-[9.5px] font-extrabold uppercase tracking-widest text-red-700">
          <AlertTriangle className="size-3.5" aria-hidden="true" />
          Stop activity & call for emergency help if
        </p>
        <ul className="mt-1.5 flex flex-col gap-1 text-[11.5px] font-bold leading-snug">
          {redFlags.slice(0, 4).map((flag) => (
            <li key={flag}>• {flag}</li>
          ))}
          <li>• Any emergency: call 911</li>
        </ul>
      </div>

      <div className="flex items-center gap-3 rounded-2xl bg-secondary/50 p-3">
        <div className="shrink-0 rounded-lg bg-white p-1">
          {shareUrl ? (
            <QRCodeSVG value={shareUrl} size={56} level="L" bgColor="#FFFFFF" fgColor="#111827" />
          ) : (
            <span className="block size-14 rounded bg-secondary" aria-hidden="true" />
          )}
        </div>
        <p className="text-[10.5px] font-medium leading-snug text-muted-foreground">
          Scan for the full family summary. This card is care information, not a legal sports clearance or medical order.
        </p>
      </div>
    </div>
  )
}

/** Print-only 1-page school pass. */
export function SchoolPrintSheet({ data }: { data: PassData }) {
  const origin = useOrigin()
  const shareUrl = origin ? buildShareUrl(data, origin) : ''
  const urgency = getUrgencyMeta(data.severity, data.redFlags)
  const concerns = getAllConcerns(data)
  const combined = `${data.conditions ?? ''} ${data.medsTried ?? ''} ${data.allergies ?? ''}`
  const needsInhaler = looksLike(combined, /inhaler|asthma|albuterol|wheez/i)
  const needsEpipen = looksLike(combined, /epi|anaphyl|peanut|bee sting|severe allergy/i)
  return (
    <article className="mx-auto w-full max-w-[7.6in] bg-white font-sans text-[#111827]">
      <header className="flex items-center justify-between border-b-2 border-[#111827] pb-3">
        <div className="flex items-center gap-3">
          <LogoMark className="size-10 shrink-0" />
          <div>
            <p className="text-xl font-extrabold leading-none tracking-tight">
              Pedi<span className="text-[#059669]">Talk</span>
            </p>
            <p className="mt-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#5B6170]">
              School / Camp / Coach Pass
            </p>
          </div>
        </div>
        <div className="text-right font-mono text-[10px] font-bold">
          <p>{data.passId}</p>
          <p>{[data.date, data.time].filter(Boolean).join(' · ')}</p>
        </div>
      </header>
      <section className="mt-4 grid grid-cols-3 gap-3">
        <div className="col-span-2 rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] p-4">
          <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-[#6B7280]">Student</p>
          <p className="text-2xl font-extrabold">{data.patientName || 'Patient'}</p>
          <p className="text-xs font-semibold text-[#4B5563]">
            {[data.age ? `Age ${data.age}` : null, data.weight || null, data.relationship || null].filter(Boolean).join(' · ')}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {concerns.map((c) => (
              <span key={c} className="rounded-md bg-[#ECFDF5] px-2 py-0.5 text-xs font-bold text-[#065F46] ring-1 ring-[#059669]/30">
                {c}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-xl border-2 border-[#DC2626] bg-[#FEF2F2] p-3">
          <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-[#B91C1C]">Allergies</p>
          <p className="mt-1 text-base font-extrabold">{data.allergies && !/^none\b/i.test(data.allergies) ? data.allergies : 'None reported'}</p>
          <p className="mt-2 font-mono text-[9px] font-bold uppercase tracking-widest text-[#B91C1C]">Rescue needs</p>
          <p className="text-sm font-extrabold">Inhaler: {needsInhaler ? 'YES' : 'no'} · EpiPen: {needsEpipen ? 'YES' : 'no'}</p>
        </div>
      </section>
      <section className="mt-3 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-[#D1D5DB] p-3">
          <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-[#6B7280]">Conditions / care notes</p>
          <p className="mt-1 text-xs font-semibold">{data.conditions?.trim() ? data.conditions : 'None listed'}</p>
          <p className="mt-1 text-xs">{data.medsTried ? `Meds / care: ${data.medsTried}` : ''}</p>
        </div>
        <div className="rounded-xl border-2 border-[#DC2626] bg-[#FEF2F2] p-3">
          <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-[#B91C1C]">Stop activity & call for help if</p>
          <ul className="mt-1 flex flex-col gap-1 text-xs font-bold">
            {(data.redFlags?.length ? data.redFlags : ['Trouble breathing', 'Face or throat swelling', 'Fainting']).slice(0, 5).map((f) => (
              <li key={f}>• {f}</li>
            ))}
            <li>• Any emergency: call 911</li>
          </ul>
        </div>
      </section>
      <section className="mt-3 flex items-center justify-between gap-4 rounded-xl border border-[#D1D5DB] bg-[#FAF8F5] p-3">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-white p-1.5">
            {shareUrl ? <QRCodeSVG value={shareUrl} size={70} level="L" bgColor="#FFFFFF" fgColor="#111827" /> : <span className="block size-[70px]" />}
          </div>
          <div>
            <p className="font-mono text-[9px] font-bold uppercase tracking-widest">Full family summary</p>
            <p className="text-[10px] text-[#4B5563]">Scan or ask the family for the full Checkup Pass.</p>
            <p className="mt-1 text-[10px] font-bold">Urgency reported by family: {urgency.label}</p>
          </div>
        </div>
        <p className="max-w-[2.4in] text-[9px] leading-snug text-[#6B7280]">
          Care information supplied by the family. Not a legal sports clearance, medical order, or diagnosis. In an emergency, call 911.
        </p>
      </section>
      <footer className="mt-3 border-t border-[#E5E7EB] pt-2 text-[9px] text-[#6B7280]">
        PediTalk · Educational and organizational tool only. Confirm care plans and medication orders with the pediatrician.
      </footer>
    </article>
  )
}
