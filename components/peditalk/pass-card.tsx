'use client'

import { QRCodeSVG } from 'qrcode.react'
import { UserRound } from 'lucide-react'
import { LogoMark } from './logo'
import { buildShareUrl, getUrgencyMeta, useOrigin } from '@/lib/share-link'
import { cn } from '@/lib/utils'

export type Relationship = 'Self / Teen' | 'Child' | 'Family Member'

export type PassData = {
  patientName?: string
  age?: string
  relationship?: Relationship
  concern: string
  description?: string
  duration: string
  question: string
  passId: string
  date: string
  time?: string
  category?: string
  note?: string
  severity?: number
}

export function PassCard({
  data,
  className,
  notchClassName = 'bg-background',
}: {
  data: PassData
  className?: string
  notchClassName?: string
}) {
  const origin = useOrigin()
  const shareUrl = origin ? buildShareUrl(data, origin) : ''
  const urgency = getUrgencyMeta(data.severity)
  const displayIssue = data.category && data.category !== data.concern ? data.category : data.concern
  const displayDesc = data.description || data.note || (data.category && data.category !== data.concern ? data.concern : '')
  const stamp = [data.date, data.time].filter(Boolean).join(' · ')
  const hasPatient = Boolean(data.patientName || data.age || data.relationship)

  return (
    <div
      className={cn(
        'relative flex w-full max-w-sm flex-col overflow-hidden rounded-[1.85rem] bg-primary text-primary-foreground shadow-2xl shadow-primary/30',
        className,
      )}
    >
      {/* Top Wallet Header */}
      <div className="flex items-center justify-between px-6 pt-6">
        <div className="flex items-center gap-2">
          <LogoMark className="size-8 rounded-xl ring-1 ring-primary-foreground/30" />
          <span className="text-lg font-bold tracking-tight">PediTalk</span>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-80">Checkup Pass</p>
          <p className="font-mono text-[11px] opacity-95">{stamp}</p>
        </div>
      </div>

      {/* Patient Identity Strip */}
      {hasPatient && (
        <div className="mx-6 mt-5 flex items-center justify-between gap-3 rounded-2xl bg-primary-foreground/12 px-3.5 py-2.5 backdrop-blur-sm">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary-foreground/20">
              <UserRound className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold leading-tight">
                {data.patientName || 'Patient'}
                {data.age ? <span className="font-semibold opacity-85">{` · Age ${data.age}`}</span> : null}
              </p>
              <p className="text-[11px] font-medium opacity-80">{data.relationship || 'Self / Teen'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Primary Issue & Urgency Badge */}
      <div className="flex flex-col gap-2 px-6 pt-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-80">Primary issue</p>
          {typeof data.severity === 'number' && (
            <span
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wide shadow-sm',
                urgency.level === 'High'
                  ? 'bg-red-600 text-white ring-1 ring-white/25'
                  : urgency.level === 'Moderate'
                    ? 'bg-amber-400 text-foreground'
                    : 'bg-primary-foreground text-primary',
              )}
            >
              <span
                className={cn(
                  'size-1.5 rounded-full',
                  urgency.level === 'High'
                    ? 'bg-white'
                    : urgency.level === 'Moderate'
                      ? 'bg-amber-950'
                      : 'bg-primary',
                )}
                aria-hidden="true"
              />
              {urgency.label}
            </span>
          )}
        </div>
        <p
          className={cn(
            'text-balance font-extrabold leading-tight tracking-tight',
            displayIssue.length > 34 ? 'text-2xl' : 'text-[1.75rem]',
          )}
        >
          {displayIssue}
        </p>
      </div>

      {/* Custom Description */}
      {displayDesc && (
        <div className="px-6 pt-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-75">What happened</p>
          <p className="mt-1 line-clamp-4 text-pretty text-sm font-medium leading-relaxed opacity-95">
            {displayDesc}
          </p>
        </div>
      )}

      {/* Duration & Pass ID */}
      <div className="grid grid-cols-2 gap-4 px-6 pt-5">
        <div className="flex flex-col gap-0.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-75">How long</p>
          <p className="text-sm font-bold leading-snug">{data.duration}</p>
        </div>
        <div className="flex flex-col gap-0.5 text-right">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-75">Pass ID</p>
          <p className="font-mono text-sm font-bold tracking-wide">{data.passId}</p>
        </div>
      </div>

      {/* Ticket Cutout Divider */}
      <div className="relative mt-5 flex items-center" aria-hidden="true">
        <span className={cn('-ml-3 size-6 rounded-full', notchClassName)} />
        <span className="mx-2 flex-1 border-t-2 border-dashed border-primary-foreground/30" />
        <span className={cn('-mr-3 size-6 rounded-full', notchClassName)} />
      </div>

      {/* Priority Question */}
      <div className="flex flex-col gap-1.5 px-6 pt-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-80">Priority question for doctor</p>
        <p className="text-pretty rounded-2xl bg-coral px-4 py-3 text-sm font-bold leading-snug text-coral-foreground shadow-sm">
          {data.question}
        </p>
      </div>

      {/* Scannable QR Code */}
      <div className="m-6 mt-5 flex items-center gap-4 rounded-2xl bg-primary-foreground p-3.5 text-foreground">
        <div data-qr={data.passId} className="flex size-[92px] shrink-0 items-center justify-center">
          {shareUrl ? (
            <QRCodeSVG
              value={shareUrl}
              size={92}
              level="L"
              bgColor="#FAF8F5"
              fgColor="#111827"
              title="QR code linking to standalone clinical summary page"
            />
          ) : (
            <span className="size-[92px] rounded-lg bg-secondary" aria-hidden="true" />
          )}
        </div>
        <div className="flex flex-col gap-1">
          <p className="font-mono text-[10px] font-bold leading-relaxed tracking-[0.18em]">
            SCAN FOR CLINICAL SUMMARY
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Opens a clean, full-screen report with zero clutter.
          </p>
        </div>
      </div>
    </div>
  )
}
