'use client'

import { useCallback, useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Check, Clock, Copy, ExternalLink, HeartHandshake, ShieldCheck, X } from 'lucide-react'
import type { PassData } from '@/lib/pass-types'
import { getShareablePhotos, usePhotoVault } from '@/lib/photo-vault'
import { buildHandoffPayload, HANDOFF_TTL_OPTIONS, type HandoffTtlHours } from '@/lib/handoff'
import { cn } from '@/lib/utils'

type CreatedShare = {
  code: string
  revokeToken: string
  expiresAt: number
  url: string
  storage: 'redis' | 'memory'
}

function useCountdown(expiresAt?: number) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!expiresAt) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [expiresAt])
  if (!expiresAt) return '0m 00s'
  const left = Math.max(0, expiresAt - now)
  const m = Math.floor(left / 60000)
  const s = Math.floor((left % 60000) / 1000)
  return `${m}m ${String(s).padStart(2, '0')}s`
}

/**
 * Creates a short-lived, revocable clinic handoff link + QR for /handoff/[code].
 * No staff account or license is required to view it.
 */
export function HandoffSharePanel({ pass, onClose }: { pass: PassData; onClose?: () => void }) {
  const vault = usePhotoVault(pass.passId)
  const [ttl, setTtl] = useState<HandoffTtlHours>(3)
  const [includePhotos, setIncludePhotos] = useState(false)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [share, setShare] = useState<CreatedShare | null>(null)
  const [copied, setCopied] = useState(false)
  const [revoking, setRevoking] = useState(false)
  const [revoked, setRevoked] = useState(false)
  const countdown = useCountdown(share?.expiresAt)
  const expired = Boolean(share && share.expiresAt <= Date.now())

  const create = async () => {
    setCreating(true)
    setError(null)
    try {
      const payload = buildHandoffPayload(pass, {
        includePhotos,
        photos: includePhotos ? getShareablePhotos(pass.passId) : [],
      })
      const response = await fetch('/api/handoff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payload, ttlHours: ttl }),
      })
      const data = (await response.json()) as {
        code?: string
        revokeToken?: string
        expiresAt?: number
        error?: string
        storage?: 'redis' | 'memory'
      }
      if (!response.ok || !data.code || !data.revokeToken || !data.expiresAt) {
        setError(data.error ?? 'Could not create the handoff link. Try again.')
        return
      }
      setShare({
        code: data.code,
        revokeToken: data.revokeToken,
        expiresAt: data.expiresAt,
        url: `${window.location.origin}/handoff/${data.code}`,
        storage: data.storage === 'redis' ? 'redis' : 'memory',
      })
      setRevoked(false)
    } catch {
      setError('Could not reach the handoff service. Check your connection and try again.')
    } finally {
      setCreating(false)
    }
  }

  const copy = useCallback(async () => {
    if (!share) return
    try {
      await navigator.clipboard.writeText(share.url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }, [share])

  const endShare = async () => {
    if (!share) return
    setRevoking(true)
    try {
      const response = await fetch(`/api/handoff/${share.code}?token=${encodeURIComponent(share.revokeToken)}`, {
        method: 'DELETE',
      })
      if (response.ok) setRevoked(true)
      else setError('Could not end the share. The link will still expire automatically.')
    } catch {
      setError('Could not end the share. The link will still expire automatically.')
    } finally {
      setRevoking(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-coral">Desktop clinic handoff</p>
          <h3 id="handoff-share-title" className="text-xl font-extrabold tracking-tight">
            Create a no-license handoff link
          </h3>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close handoff panel"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
        Front-desk staff, nurses, or doctors open a clean desktop SBAR summary in any browser. No staff account or
        per-seat license. The link expires automatically and the family can end it at any time.
      </p>

      {!share ? (
        <>
          <fieldset className="flex flex-col gap-2">
            <legend className="text-xs font-bold">Link lifetime</legend>
            <div className="grid grid-cols-3 gap-2">
              {HANDOFF_TTL_OPTIONS.map((item) => (
                <button
                  key={item.hours}
                  type="button"
                  onClick={() => setTtl(item.hours)}
                  aria-pressed={ttl === item.hours}
                  className={cn(
                    'h-11 rounded-2xl border-2 text-sm font-bold transition-colors',
                    ttl === item.hours
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background text-foreground hover:border-primary/40',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="flex items-start gap-2.5 rounded-2xl border border-border bg-background px-3.5 py-3">
            <input
              type="checkbox"
              checked={includePhotos}
              onChange={(event) => setIncludePhotos(event.target.checked)}
              className="mt-0.5 size-4 accent-[#059669]"
            />
            <span className="text-xs font-semibold leading-relaxed">
              Include photos marked “share in handoff”
              <span className="block font-medium text-muted-foreground">
                {vault.photos.filter((p) => p.shareInHandoff).length} of {vault.photos.length} local photos marked. Photos
                stay off by default.
              </span>
            </span>
          </label>

          {error && (
            <p role="alert" className="rounded-2xl bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-800 ring-1 ring-red-500/30">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={create}
            disabled={creating}
            className="flex h-12 items-center justify-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background disabled:opacity-60"
          >
            <HeartHandshake className="size-4" aria-hidden="true" />
            {creating ? 'Creating secure link…' : 'Create handoff link'}
          </button>
          <p className="flex items-start gap-1.5 text-[11px] leading-snug text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
            No permanent searchable chart is stored. The handoff is deleted when it expires or the share ends. It is a
            patient-supplied summary — not the legal medical record or a HIPAA-certified EHR portal.
          </p>
        </>
      ) : revoked || expired ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl bg-secondary/50 px-5 py-8 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-card text-primary">
            <Check className="size-6" aria-hidden="true" />
          </span>
          <p className="text-base font-extrabold">{revoked ? 'Share ended' : 'Handoff link expired'}</p>
          <p className="max-w-xs text-xs font-medium leading-relaxed text-muted-foreground">
            {revoked
              ? 'The link no longer opens. Anyone who scanned the old QR code sees an expired message.'
              : 'The link expired automatically. Create a new one if the clinic still needs it.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setShare(null)
              setRevoked(false)
            }}
            className="h-10 rounded-full bg-foreground px-5 text-xs font-semibold text-background"
          >
            Create another link
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-col items-center gap-3 rounded-3xl bg-secondary/40 p-4">
            <div className="rounded-2xl bg-white p-3 shadow-sm">
              <QRCodeSVG value={share.url} size={132} level="L" bgColor="#FFFFFF" fgColor="#111827" />
            </div>
            <p className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1 font-mono text-[11px] font-bold text-foreground ring-1 ring-border">
              <Clock className="size-3.5 text-coral" aria-hidden="true" />
              Expires in {countdown}
            </p>
            <p className="text-center text-[11px] leading-snug text-muted-foreground">
              Read-only desktop view for front desk, nurses, or doctors. No login or license needed.
            </p>
            {share.storage === 'memory' && (
              <p className="rounded-xl bg-amber-50 px-3 py-2 text-center text-[10.5px] font-semibold leading-snug text-amber-950 ring-1 ring-amber-500/40">
                Demo storage is active on this server instance only. Add Upstash Redis env keys for handoff links that work
                across devices and server restarts.
              </p>
            )}
          </div>
          <input
            type="text"
            readOnly
            value={share.url}
            onFocus={(event) => event.currentTarget.select()}
            aria-label="Handoff link URL"
            className="h-11 w-full rounded-2xl border-2 border-border bg-background px-3.5 font-mono text-[11px] outline-none"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={copy}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground"
            >
              {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
              {copied ? 'Link copied' : 'Copy link'}
            </button>
            <a
              href={share.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center justify-center gap-1.5 rounded-full border-2 border-border px-4 text-xs font-bold"
            >
              <ExternalLink className="size-4" aria-hidden="true" />
              Open handoff
            </a>
            <button
              type="button"
              onClick={endShare}
              disabled={revoking}
              className="flex h-11 items-center justify-center gap-1.5 rounded-full border-2 border-red-500/40 px-4 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-60"
            >
              {revoking ? 'Ending…' : 'End share now'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
