'use client'

import { QRCodeSVG } from 'qrcode.react'
import { AlertTriangle, Pill, ShieldAlert, Thermometer, UserRound } from 'lucide-react'
import { LogoMark } from './logo'
import { getAllConcerns, hasHighRiskFlag, type PassData } from '@/lib/pass-types'
import { buildShareUrl, getUrgencyMeta, useOrigin } from '@/lib/share-link'
import { buildSbar } from '@/lib/clinical'
import { cn } from '@/lib/utils'

export type Relationship = 'Self / Teen' | 'Child' | 'Family Member'
export type { PassData } from '@/lib/pass-types'

export function PassCard({
  data,
  className,
  notchClassName = 'bg-background',
  showSbar = false,
}: {
  data: PassData
  className?: string
  notchClassName?: string
  showSbar?: boolean
}) {
  const origin = useOrigin()
  const shareUrl = origin ? buildShareUrl(data, origin) : ''
  const urgency = getUrgencyMeta(data.severity, data.redFlags)
  const allConcerns = getAllConcerns(data)
  const flagged = hasHighRiskFlag(data.redFlags)
  const displayDesc =
    data.description || data.note || (data.category && data.category !== data.concern ? data.concern : '')
  const stamp = [data.date, data.time].filter(Boolean).join(' · ')
  const hasPatient = Boolean(data.patientName || data.age || data.weight || data.relationship)
  const hasSafetyStrip = Boolean(data.allergies || data.temperature || data.medsTried || data.redFlags?.length)

  return (
    <div
      className={cn(
        'relative flex w-full max-w-sm flex-col overflow-hidden rounded-[1.85rem] bg-primary text-primary-foreground shadow-2xl shadow-primary/30',
        className,
      )}
    >
      {/* Top Color-Coded Urgency Triage Bar */}
      <div
        className={cn(
          'flex items-center justify-between gap-2 px-5 py-2.5 font-mono text-[10px] font-extrabold uppercase tracking-[0.16em]',
          urgency.level === 'High'
            ? 'bg-red-600 text-white'
            : urgency.level === 'Moderate'
              ? 'bg-amber-400 text-foreground'
              : 'bg-emerald-900/55 text-primary-foreground',
        )}
      >
        <span className="flex items-center gap-1.5">
          {urgency.level === 'High' ? (
            <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <span
              className={cn(
                'size-2 rounded-full',
                urgency.level === 'Moderate' ? 'bg-amber-950' : 'bg-emerald-300',
              )}
              aria-hidden="true"
            />
          )}
          {urgency.label}
        </span>
        <span className="tracking-wide opacity-90">{data.passId}</span>
      </div>

      {/* Wallet Brand Header */}
      <div className="flex items-center justify-between px-6 pt-4">
        <div className="flex items-center gap-2">
          <LogoMark className="size-7 rounded-lg ring-1 ring-primary-foreground/30" />
          <span className="text-base font-extrabold tracking-tight">PediTalk Pass</span>
        </div>
        <p className="font-mono text-[10px] opacity-85">{stamp}</p>
      </div>

      {/* Patient Identity Strip */}
      {hasPatient && (
        <div className="mx-6 mt-3.5 flex items-center gap-2.5 rounded-2xl bg-primary-foreground/14 px-3.5 py-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary-foreground/20">
            <UserRound className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-extrabold leading-tight">
              {data.patientName || 'Patient'}
              {data.age ? <span className="font-semibold opacity-90">{` · Age ${data.age}`}</span> : null}
              {data.weight ? <span className="font-semibold opacity-80">{` · ${data.weight}`}</span> : null}
            </p>
            <p className="text-[11px] font-medium opacity-80">{data.relationship || 'Self / Teen'}</p>
          </div>
        </div>
      )}

      {/* All Selected & Custom Concerns */}
      <div className="flex flex-col gap-2 px-6 pt-4">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] opacity-80">
          {allConcerns.length > 1 ? `Presenting concerns (${allConcerns.length})` : 'Primary issue'}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {allConcerns.slice(0, 6).map((item) => (
            <span
              key={item}
              className="rounded-lg bg-primary-foreground/20 px-2.5 py-1 text-xs font-bold leading-none text-primary-foreground"
            >
              {item}
            </span>
          ))}
          {allConcerns.length > 6 && (
            <span className="rounded-lg bg-primary-foreground/15 px-2.5 py-1 text-xs font-bold leading-none opacity-85">
              +{allConcerns.length - 6} more
            </span>
          )}
        </div>
      </div>

      {/* Narrative */}
      {displayDesc && (
        <div className="px-6 pt-3">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] opacity-75">What happened</p>
          <p className="mt-1 line-clamp-3 text-pretty text-xs font-medium leading-relaxed opacity-95">
            {displayDesc}
          </p>
        </div>
      )}

      {/* Duration & Course */}
      <div className="grid grid-cols-2 gap-3 px-6 pt-4">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] opacity-75">Duration</p>
          <p className="text-xs font-extrabold leading-snug">{data.duration}</p>
        </div>
        <div className="text-right">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] opacity-75">Pattern</p>
          <p className="text-xs font-extrabold leading-snug">{data.course || 'Not specified'}</p>
        </div>
      </div>

      {/* Compact Clinical Safety Strip */}
      {hasSafetyStrip && (
        <div className="mx-6 mt-3.5 flex flex-wrap gap-1.5 rounded-xl bg-foreground/20 p-2.5 text-[10.5px] font-semibold leading-tight">
          {data.allergies && (
            <span className="inline-flex items-center gap-1 rounded-md bg-red-600 px-2 py-0.5 font-bold text-white">
              <ShieldAlert className="size-3 shrink-0" aria-hidden="true" />
              Allergy: {data.allergies}
            </span>
          )}
          {data.temperature && (
            <span className="inline-flex items-center gap-1 rounded-md bg-primary-foreground/20 px-2 py-0.5">
              <Thermometer className="size-3 shrink-0" aria-hidden="true" />
              {data.temperature}
            </span>
          )}
          {data.medsTried && (
            <span className="inline-flex items-center gap-1 rounded-md bg-primary-foreground/20 px-2 py-0.5">
              <Pill className="size-3 shrink-0" aria-hidden="true" />
              Meds logged
            </span>
          )}
          {data.redFlags && data.redFlags.length > 0 && (
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-bold',
                flagged ? 'bg-red-500 text-white' : 'bg-primary-foreground/20',
              )}
            >
              {flagged && <AlertTriangle className="size-3 shrink-0" aria-hidden="true" />}
              {data.redFlags.length} flag{data.redFlags.length === 1 ? '' : 's'}
            </span>
          )}
        </div>
      )}

      {/* Ticket Cutout Divider */}
      <div className="relative mt-4 flex items-center" aria-hidden="true">
        <span className={cn('-ml-3 size-6 rounded-full', notchClassName)} />
        <span className="mx-2 flex-1 border-t-2 border-dashed border-primary-foreground/30" />
        <span className={cn('-mr-3 size-6 rounded-full', notchClassName)} />
      </div>

      {/* Priority Question */}
      <div className="flex flex-col gap-1.5 px-6 pt-3">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] opacity-80">
          Priority question for doctor
        </p>
        <p className="text-pretty rounded-2xl bg-coral px-3.5 py-2.5 text-sm font-bold leading-snug text-coral-foreground shadow-sm">
          {data.question}
        </p>
        {data.visitGoal && (
          <p className="text-[11px] font-semibold opacity-85">{`Goal: ${data.visitGoal}`}</p>
        )}
      </div>

      {/* Doctor-ready 30-second SBAR script */}
      {showSbar && (() => {
        const sbar = buildSbar(data)
        const rows = [
          { key: 'S', label: 'Situation', value: sbar.situation },
          { key: 'B', label: 'Background', value: sbar.background },
          { key: 'A', label: 'Assessment', value: sbar.assessment },
          { key: 'R', label: 'Request', value: sbar.request },
        ]
        return (
          <div className="mt-4 flex flex-col gap-1.5 px-6">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] opacity-80">
              30-second SBAR script
            </p>
            <div className="flex flex-col gap-1 rounded-2xl bg-foreground/20 p-2.5">
              {rows.map((row) => (
                <p key={row.key} className="text-[10.5px] font-medium leading-snug">
                  <span className="mr-1.5 inline-flex size-4 items-center justify-center rounded bg-coral align-middle font-mono text-[9px] font-extrabold text-coral-foreground">
                    {row.key}
                  </span>
                  <span className="line-clamp-2 align-middle">{row.value}</span>
                </p>
              ))}
            </div>
            {data.vitals && (
              <p className="text-[10.5px] font-semibold leading-snug opacity-90">
                <span className="font-mono text-[9px] font-bold uppercase tracking-widest opacity-80">Vitals: </span>
                {data.vitals}
              </p>
            )}
            {data.pinnedQuestions && data.pinnedQuestions.length > 0 && (
              <div className="flex flex-col gap-0.5 text-[10.5px] font-semibold leading-snug opacity-90">
                <span className="font-mono text-[9px] font-bold uppercase tracking-widest opacity-80">Pinned questions</span>
                {data.pinnedQuestions.map((q) => (
                  <span key={q}>• {q}</span>
                ))}
              </div>
            )}
          </div>
        )
      })()}

      {/* Scannable QR Code */}
      <div className="m-5 mt-4 flex items-center gap-3.5 rounded-2xl bg-primary-foreground p-3 text-foreground">
        <div data-qr={data.passId} className="flex size-[84px] shrink-0 items-center justify-center">
          {shareUrl ? (
            <QRCodeSVG
              value={shareUrl}
              size={84}
              level="L"
              bgColor="#FAF8F5"
              fgColor="#111827"
              title="QR code linking to standalone clinical summary page"
            />
          ) : (
            <span className="size-[84px] rounded-lg bg-secondary" aria-hidden="true" />
          )}
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="font-mono text-[10px] font-bold leading-relaxed tracking-[0.16em]">
            SCAN FOR DOCTOR SUMMARY
          </p>
          <p className="text-[11px] leading-snug text-muted-foreground">
            Opens the clean full-page report &amp; printable clinic sheet.
          </p>
        </div>
      </div>
    </div>
  )
}
