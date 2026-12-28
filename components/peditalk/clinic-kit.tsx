'use client'

import { useEffect, useMemo, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Copy, Check, Printer, QrCode, Stethoscope } from 'lucide-react'
import { LogoMark } from './logo'
import { ClinicalTransition } from './clinical-transition'

function buildUrl(origin: string, clinic: string, medium: string) {
  const base = origin || 'https://mypeditalk.com'
  const params = new URLSearchParams({
    utm_source: 'clinic-kit',
    utm_medium: medium,
    utm_campaign: 'waiting-room',
  })
  if (clinic.trim()) params.set('utm_content', clinic.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40))
  return `${base}/?${params.toString()}`
}

export function ClinicKit() {
  const [origin, setOrigin] = useState('')
  const [clinic, setClinic] = useState('')
  const [medium, setMedium] = useState<'tent-card' | 'poster' | 'flyer'>('tent-card')
  const [copied, setCopied] = useState(false)
  const [entering, setEntering] = useState(true)

  useEffect(() => {
    setOrigin(window.location.origin)
  }, [])

  const url = useMemo(() => buildUrl(origin, clinic, medium), [origin, clinic, medium])
  const cards = medium === 'tent-card' ? 3 : medium === 'flyer' ? 2 : 1

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="clinic-kit-root min-h-screen bg-[#F8FAFC] px-4 py-6 text-foreground sm:px-6">
      <ClinicalTransition
        active={entering}
        title="Opening clinic kit"
        steps={['Loading clinic kit settings', 'Formatting printable cards', 'Ready to print']}
        onDone={() => setEntering(false)}
      />
      {/* Formal print-only clinic header */}
      <header className="hidden print:block">
        <div className="flex items-start justify-between gap-4 border-b-2 border-[#0F172A] pb-3">
          <div>
            <p className="text-[15px] font-extrabold uppercase tracking-[0.06em] text-[#0F172A]">
              Pediatric Clinical Handoff — Waiting-Room Intake Kit
            </p>
            <p className="mt-1 font-mono text-[10px] font-bold text-[#0F172A]">
              Printed {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              {clinic.trim() ? ` · ${clinic.trim()}` : ''}
            </p>
          </div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#0F172A]">PediTalk Clinic Kit</p>
        </div>
      </header>

      {/* Controls (hidden in print) */}
      <header className="clinic-kit-no-print mx-auto flex max-w-4xl flex-col gap-4 rounded-md border border-border bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <LogoMark className="size-10 rounded" />
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">Clinic Kit</p>
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Waiting-room QR tent cards</h1>
            </div>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-[#115E59]"
          >
            <Printer className="size-4" aria-hidden="true" />
            Print kit
          </button>
        </div>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Print and fold these cards for the waiting room, front desk, or exam rooms. Each QR opens PediTalk with UTM
          tracking. Families use Guest Mode — no staff account, login, or per-seat license is needed.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5 text-xs font-bold sm:col-span-2">
            Clinic / location name (optional, added to the link and card)
            <input
              type="text"
              value={clinic}
              onChange={(event) => setClinic(event.target.value.slice(0, 60))}
              placeholder="e.g., Riverside Pediatrics"
              className="h-10 rounded-md border border-border bg-white px-3 text-sm font-medium outline-none focus:border-primary"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-bold">
            Card type
            <select
              value={medium}
              onChange={(event) => setMedium(event.target.value as 'tent-card' | 'poster' | 'flyer')}
              className="h-10 rounded-md border border-border bg-white px-3 text-sm font-semibold outline-none focus:border-primary"
            >
              <option value="tent-card">Tent card (3 per page)</option>
              <option value="flyer">Flyer (2 per page)</option>
              <option value="poster">Poster (1 per page)</option>
            </select>
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            readOnly
            value={url}
            onFocus={(event) => event.currentTarget.select()}
            aria-label="Clinic kit tracking URL"
            className="h-10 min-w-0 flex-1 rounded-md border border-border bg-[#F8FAFC] px-3 font-mono text-[11px] outline-none"
          />
          <button
            type="button"
            onClick={copy}
            className="flex h-10 items-center gap-1.5 rounded-md border border-border bg-white px-3.5 text-xs font-bold hover:border-primary"
          >
            {copied ? <Check className="size-3.5 text-primary" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy link'}
          </button>
        </div>
        <p className="text-[11px] font-medium text-muted-foreground">
          UTM tags: <span className="font-mono">utm_source=clinic-kit · utm_medium={medium} · utm_campaign=waiting-room</span>
        </p>
      </header>

      {/* Printable cards */}
      <main className="mx-auto mt-6 flex max-w-4xl flex-col gap-4 print:mt-2 print:gap-0">
        {Array.from({ length: cards }).map((_, index) => (
          <article
            key={index}
            className="clinic-kit-card flex break-inside-avoid flex-col items-center gap-4 rounded-md border border-border bg-white px-6 py-8 text-center"
          >
            <div className="flex items-center gap-2">
              <LogoMark className="size-9 rounded" />
              <span className="text-2xl font-extrabold tracking-tight text-foreground">
                Pedi<span className="text-primary">Talk</span>
              </span>
            </div>
            <div>
              <p className="clinic-kit-no-print font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">Before your visit</p>
              <h2 className="mt-1 text-balance text-2xl font-extrabold leading-tight tracking-tight text-foreground">
                Scan to build a structured Checkup Pass
              </h2>
              <p className="clinic-kit-no-print mx-auto mt-1.5 max-w-sm text-sm font-medium leading-relaxed text-muted-foreground">
                List symptoms, meds, allergies, and your top question. Print a one-page clinical sheet or share a
                bilingual summary with your doctor. Free in any browser. Guest Mode, no account needed.
              </p>
            </div>
            <div className="rounded-md border border-border bg-white p-3">
              <QRCodeSVG value={url} size={136} level="M" bgColor="#FFFFFF" fgColor="#0F172A" />
            </div>
            <div className="flex flex-col items-center gap-1">
              <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-foreground">
                <QrCode className="size-3.5 text-primary" aria-hidden="true" />
                Scan with your phone camera
              </p>
              <p className="text-xs font-semibold text-foreground">
                {clinic.trim() ? clinic.trim() : 'PediTalk'} ·{' '}
                <span className="font-mono text-[11px] text-muted-foreground">mypeditalk.com</span>
              </p>
            </div>
            <p className="clinic-kit-no-print flex max-w-md items-start gap-1.5 text-[10px] leading-snug text-muted-foreground">
              <Stethoscope className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
              Educational visit-prep tool only. Not medical advice or diagnosis. In an emergency, call 911. PediTalk is
              not a HIPAA-certified EHR portal and does not connect to your clinic&apos;s medical record.
            </p>
            {medium === 'tent-card' && (
              <p className="clinic-kit-no-print font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                — fold here · card {index + 1} of {cards} —
              </p>
            )}
          </article>
        ))}
      </main>
      <footer className="mt-3 hidden border-t border-[#CBD5E1] pt-2 print:block">
        <p className="text-[8.5px] leading-snug text-[#475569]">
          Clinical intake summary prepared by caregiver/patient; verify all dosing and triage decisions with licensed clinician.
        </p>
      </footer>
    </div>
  )
}
