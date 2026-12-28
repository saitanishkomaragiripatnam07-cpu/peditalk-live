'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  GitCompareArrows,
  HeartHandshake,
  Printer,
  QrCode,
  Search,
  Share2,
  Trash2,
  WalletCards,
  X,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useSavedPasses } from '@/lib/saved-passes'
import { removeVisitNote } from '@/lib/visit-notes'
import { downloadPassPng, passToPortalText } from '@/lib/pass-export'
import { buildSbar, evaluateTriage } from '@/lib/clinical'
import { getAllConcerns, makePassId, type PassData } from '@/lib/pass-types'
import { buildShareUrl, getUrgencyMeta, useOrigin } from '@/lib/share-link'
import { PassCard } from './pass-card'
import { HandoffSharePanel } from './handoff-share-panel'
import { VisitNotesDrawer } from './visit-notes-drawer'
import { usePrintPass } from './print-provider'
import { Modal } from './modal'
import { useAppNav } from './navigation-context'
import { cn } from '@/lib/utils'

const spring = { type: 'spring', stiffness: 380, damping: 30 } as const
type UrgencyFilter = 'All' | 'High' | 'Moderate' | 'Low'

function passMatches(pass: PassData, query: string, filter: UrgencyFilter) {
  const urgency = getUrgencyMeta(pass.severity, pass.redFlags)
  if (filter !== 'All' && urgency.level !== filter) return false
  const q = query.trim().toLowerCase()
  if (!q) return true
  const haystack = [
    pass.patientName,
    pass.passId,
    pass.concern,
    ...(pass.categories ?? []),
    ...(pass.customSymptoms ?? []),
    urgency.level,
    pass.date,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return haystack.includes(q)
}

function compareRows(a: PassData, b: PassData) {
  const urgencyA = getUrgencyMeta(a.severity, a.redFlags)
  const urgencyB = getUrgencyMeta(b.severity, b.redFlags)
  const triageA = evaluateTriage({
    symptomIds: [],
    concernLabels: getAllConcerns(a),
    description: a.description,
    durationId: undefined,
    course: a.course,
    redFlags: a.redFlags,
    temperature: a.temperature,
    age: a.age,
  })
  const triageB = evaluateTriage({
    symptomIds: [],
    concernLabels: getAllConcerns(b),
    description: b.description,
    durationId: undefined,
    course: b.course,
    redFlags: b.redFlags,
    temperature: b.temperature,
    age: b.age,
  })
  return [
    { label: 'Date & time', a: [a.date, a.time].filter(Boolean).join(' · ') || '—', b: [b.date, b.time].filter(Boolean).join(' · ') || '—' },
    { label: 'Urgency', a: urgencyA.shortLabel, b: urgencyB.shortLabel },
    { label: 'Triage hint', a: triageA.label, b: triageB.label },
    { label: 'Concerns', a: getAllConcerns(a).join(', ') || '—', b: getAllConcerns(b).join(', ') || '—' },
    { label: 'Duration & pattern', a: `${a.duration}${a.course ? ` · ${a.course}` : ''}`, b: `${b.duration}${b.course ? ` · ${b.course}` : ''}` },
    { label: 'Temperature', a: a.temperature || '—', b: b.temperature || '—' },
    { label: 'Vitals', a: a.vitals || '—', b: b.vitals || '—' },
    { label: 'Safety flags', a: a.redFlags?.join(', ') || 'None checked', b: b.redFlags?.join(', ') || 'None checked' },
    { label: 'Priority question', a: a.question || '—', b: b.question || '—' },
    { label: 'Pinned questions', a: a.pinnedQuestions?.join(' · ') || '—', b: b.pinnedQuestions?.join(' · ') || '—' },
  ]
}

/** Co-parent diff: concise "what changed since last visit" for the same patient. */
function CoParentDiff({ current, previous }: { current: PassData; previous: PassData }) {
  const rows = compareRows(previous, current).filter(
    (row) =>
      row.label !== 'Date & time' &&
      row.a.trim().toLowerCase() !== row.b.trim().toLowerCase(),
  )
  if (rows.length === 0) return null
  return (
    <details className="w-full max-w-sm rounded-2xl border border-coral/40 bg-coral/[0.06] px-4 py-3 open:bg-coral/[0.09]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-extrabold text-foreground">
        <span className="flex items-center gap-1.5">
          <GitCompareArrows className="size-4 text-coral" aria-hidden="true" />
          What changed since last visit
          <span className="rounded-full bg-coral/20 px-2 py-0.5 font-mono text-[9px] font-bold text-[#9A3412]">
            {rows.length} change{rows.length === 1 ? '' : 's'}
          </span>
        </span>
        <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
          vs {previous.passId}
        </span>
      </summary>
      <ul className="mt-2.5 flex flex-col gap-1.5">
        {rows.map((row) => (
          <li key={row.label} className="rounded-xl bg-card px-3 py-2 text-[11px] leading-snug ring-1 ring-border">
            <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-muted-foreground">{row.label}</p>
            <p className="mt-0.5 font-medium text-muted-foreground line-through decoration-foreground/30">
              {row.a || '—'}
            </p>
            <p className="font-bold text-foreground">→ {row.b || '—'}</p>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[9.5px] leading-snug text-muted-foreground">
        A plain summary for co-parents and caregivers. Not a medical record.
      </p>
    </details>
  )
}

export function SavedPasses() {
  const { passes, remove, save } = useSavedPasses()
  const { printPass } = usePrintPass()
  const { importToPass, navigate } = useAppNav()
  const origin = useOrigin()
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<UrgencyFilter>('All')
  const [compareIds, setCompareIds] = useState<string[]>([])
  const [sharePass, setSharePass] = useState<PassData | null>(null)
  const [shareCopied, setShareCopied] = useState(false)
  const [handoffPass, setHandoffPass] = useState<PassData | null>(null)

  const filtered = useMemo(
    () => passes.filter((pass) => passMatches(pass, query, filter)),
    [passes, query, filter],
  )

  const comparePasses = useMemo(
    () =>
      compareIds
        .map((id) => passes.find((pass) => pass.passId === id))
        .filter((pass): pass is PassData => Boolean(pass)),
    [compareIds, passes],
  )

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      window.setTimeout(() => setCopiedId(null), 1800)
    } catch {
      setCopiedId(null)
    }
  }

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id)
      if (prev.length >= 2) return [prev[1], id]
      return [...prev, id]
    })
  }

  const duplicateForFollowUp = (pass: PassData) => {
    const now = new Date()
    const copyPass: PassData = {
      ...pass,
      passId: makePassId(),
      date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      pinnedQuestions: pass.pinnedQuestions ? [...pass.pinnedQuestions] : undefined,
      categories: pass.categories ? [...pass.categories] : undefined,
      customSymptoms: pass.customSymptoms ? [...pass.customSymptoms] : undefined,
      redFlags: pass.redFlags ? [...pass.redFlags] : undefined,
    }
    save(copyPass)
    importToPass({ fullPass: copyPass, sourcePassId: pass.passId })
  }

  if (passes.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-[2rem] border-2 border-dashed border-border px-6 py-12 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <WalletCards className="size-7" aria-hidden="true" />
        </span>
        <p className="text-lg font-bold">No passes yet</p>
        <p className="text-pretty text-base text-muted-foreground">
          Build a Checkup Pass and it saves automatically right here in your browser.
        </p>
        <button
          type="button"
          onClick={() => navigate('pass')}
          className="flex h-12 items-center rounded-full bg-foreground px-6 font-semibold text-background"
        >
          Make my first pass
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      {/* Search + urgency filter */}
      <div className="flex flex-col gap-3 rounded-[2rem] border border-border bg-card p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative flex flex-1 items-center">
            <span className="sr-only">Search saved passes</span>
            <Search className="pointer-events-none absolute left-4 size-4 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by patient name, pass ID, or concern"
              className="h-12 w-full rounded-full border-2 border-border bg-background pl-11 pr-4 text-sm font-medium outline-none placeholder:text-muted-foreground/70 focus:border-primary"
            />
          </label>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by urgency">
            {(['All', 'High', 'Moderate', 'Low'] as UrgencyFilter[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                aria-pressed={filter === item}
                className={cn(
                  'rounded-full border px-3.5 py-2 text-xs font-bold transition-colors',
                  filter === item
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground',
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-muted-foreground">
          <p>
            {`${filtered.length} of ${passes.length} saved on this device · stored only in your browser`}
          </p>
          {compareIds.length > 0 && (
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="flex items-center gap-1 text-xs font-semibold text-primary underline-offset-2 hover:underline"
            >
              <X className="size-3.5" aria-hidden="true" />
              Clear comparison ({compareIds.length}/2)
            </button>
          )}
        </div>
      </div>

      {/* Side-by-side comparison */}
      {comparePasses.length === 2 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring}
          className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-xl shadow-foreground/5"
        >
          <div className="flex items-center gap-2 border-b border-border bg-secondary/40 px-5 py-3">
            <GitCompareArrows className="size-4 text-primary" aria-hidden="true" />
            <p className="text-sm font-extrabold">Visit history comparison</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="w-36 px-5 py-3 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Field
                  </th>
                  {comparePasses.map((p) => (
                    <th key={p.passId} className="px-5 py-3 align-top">
                      <p className="font-extrabold">{p.patientName || 'Patient'}</p>
                      <p className="font-mono text-[10px] font-bold text-muted-foreground">{p.passId}</p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {compareRows(comparePasses[0], comparePasses[1]).map((row) => {
                  const changed = row.a.trim().toLowerCase() !== row.b.trim().toLowerCase()
                  return (
                    <tr key={row.label} className="border-b border-border/60 last:border-0">
                      <td className="px-5 py-3 align-top font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        {row.label}
                      </td>
                      <td className={cn('px-5 py-3 align-top text-sm leading-relaxed', changed && 'bg-coral/5 font-semibold')}>
                        {row.a}
                      </td>
                      <td className={cn('px-5 py-3 align-top text-sm leading-relaxed', changed && 'bg-coral/5 font-semibold')}>
                        {row.b}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Saved passes grid */}
      <ul className="grid gap-6 lg:grid-cols-2">
        <AnimatePresence initial={false}>
          {filtered.map((p, i) => {
            const urgency = getUrgencyMeta(p.severity, p.redFlags)
            const comparing = compareIds.includes(p.passId)
            const sbar = buildSbar(p)
            const sourceIndex = passes.findIndex((item) => item.passId === p.passId)
            const previousSamePatient = passes
              .slice(sourceIndex + 1)
              .find(
                (item) =>
                  (item.patientName || '').trim().toLowerCase() === (p.patientName || '').trim().toLowerCase(),
              )
            return (
              <motion.li
                key={p.passId}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ ...spring, delay: Math.min(i, 6) * 0.03 }}
                className="flex flex-col items-center gap-3 rounded-[2rem] border border-border bg-card/40 p-4 sm:p-5"
              >
                <div className="flex w-full max-w-sm items-center justify-between gap-2">
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider',
                      urgency.pill,
                    )}
                  >
                    {urgency.shortLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleCompare(p.passId)}
                    aria-pressed={comparing}
                    className={cn(
                      'flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors',
                      comparing
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground',
                    )}
                  >
                    <GitCompareArrows className="size-3.5" aria-hidden="true" />
                    {comparing ? 'Comparing' : 'Compare'}
                  </button>
                </div>

                <PassCard data={p} showSbar careAction notchClassName="bg-background" />

                {previousSamePatient && <CoParentDiff current={p} previous={previousSamePatient} />}

                <VisitNotesDrawer passId={p.passId} />

                <div className="grid w-full max-w-sm grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => printPass(p)}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-95"
                  >
                    <Printer className="size-3.5" aria-hidden="true" />
                    Print Clean Sheet
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadPassPng(p)}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-card text-xs font-semibold ring-1 ring-border hover:bg-secondary"
                  >
                    <Download className="size-3.5" aria-hidden="true" />
                    Wallet Pass
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateForFollowUp(p)}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-coral/15 text-xs font-semibold text-foreground ring-1 ring-coral/35 hover:bg-coral/25"
                  >
                    <Copy className="size-3.5" aria-hidden="true" />
                    Duplicate for Follow-Up
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShareCopied(false)
                      setSharePass(p)
                    }}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-card text-xs font-semibold ring-1 ring-border hover:bg-secondary"
                  >
                    <QrCode className="size-3.5" aria-hidden="true" />
                    Share / QR View
                  </button>
                  <button
                    type="button"
                    onClick={() => setHandoffPass(p)}
                    className="col-span-2 flex h-10 items-center justify-center gap-1.5 rounded-full bg-coral/15 text-xs font-semibold text-foreground ring-1 ring-coral/35 hover:bg-coral/25"
                  >
                    <HeartHandshake className="size-3.5" aria-hidden="true" />
                    Clinic Handoff Link (expires, no login)
                  </button>
                  <button
                    type="button"
                    onClick={() => copy(p.passId, sbar.full)}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-card text-xs font-semibold ring-1 ring-border hover:bg-secondary"
                  >
                    {copiedId === p.passId ? (
                      <Check className="size-3.5 text-primary" aria-hidden="true" />
                    ) : (
                      <Share2 className="size-3.5" aria-hidden="true" />
                    )}
                    <span aria-live="polite">{copiedId === p.passId ? 'SBAR Copied' : 'Copy SBAR'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      remove(p.passId)
                      removeVisitNote(p.passId)
                    }}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-card text-xs font-semibold text-coral ring-1 ring-border hover:bg-coral/10"
                    aria-label={`Delete pass ${p.passId}`}
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>

      {filtered.length === 0 && (
        <div className="rounded-[2rem] border-2 border-dashed border-border px-6 py-10 text-center">
          <p className="text-base font-bold">No passes match that search</p>
          <p className="mt-1 text-sm text-muted-foreground">Try another name, pass ID, or clear the urgency filter.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setFilter('All')
            }}
            className="mt-3 h-10 rounded-full bg-foreground px-5 text-xs font-semibold text-background"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Expiring, revocable no-license clinic handoff modal */}
      <Modal open={Boolean(handoffPass)} onClose={() => setHandoffPass(null)} labelledBy="handoff-share-title">
        {handoffPass ? <HandoffSharePanel pass={handoffPass} onClose={() => setHandoffPass(null)} /> : null}
      </Modal>

      {/* Quick-share QR clinical view modal */}
      <Modal
        open={Boolean(sharePass)}
        onClose={() => setSharePass(null)}
        labelledBy="saved-share-title"
      >
        {sharePass ? (
          (() => {
            const url = origin ? buildShareUrl(sharePass, origin) : ''
            return (
              <>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-coral">QR-ready clinical view</p>
                    <h2 id="saved-share-title" className="text-2xl font-extrabold tracking-tight">
                      Share {sharePass.patientName || 'this pass'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSharePass(null)}
                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary"
                    aria-label="Close share dialog"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="mt-4 flex flex-col items-center gap-3 rounded-3xl bg-secondary/40 p-4">
                  <div className="rounded-2xl bg-white p-3 shadow-sm">
                    {url ? (
                      <QRCodeSVG value={url} size={148} level="L" bgColor="#FFFFFF" fgColor="#111827" />
                    ) : (
                      <div className="size-[148px] rounded-lg bg-secondary" aria-hidden="true" />
                    )}
                  </div>
                  <p className="text-center text-xs text-muted-foreground">
                    Scan to open the clean read-only summary. Anyone with the link can view this pass.
                  </p>
                </div>
                <input
                  type="text"
                  readOnly
                  value={url}
                  onFocus={(e) => e.currentTarget.select()}
                  className="mt-4 h-12 w-full rounded-2xl border-2 border-border bg-background px-4 font-mono text-xs outline-none"
                  aria-label="Shareable pass URL"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      if (!url) return
                      try {
                        await navigator.clipboard.writeText(url)
                        setShareCopied(true)
                        window.setTimeout(() => setShareCopied(false), 1800)
                      } catch {
                        setShareCopied(false)
                      }
                    }}
                    className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
                  >
                    {shareCopied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                    {shareCopied ? 'Link Copied!' : 'Copy Share Link'}
                  </button>
                  {url && (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-12 items-center justify-center gap-1.5 rounded-full border-2 border-border px-4 text-sm font-semibold"
                    >
                      <ExternalLink className="size-4" aria-hidden="true" />
                      Open View
                    </a>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => copy(sharePass.passId, passToPortalText(sharePass))}
                  className="mt-2 flex h-10 w-full items-center justify-center gap-1.5 rounded-full text-xs font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  <Copy className="size-3.5" aria-hidden="true" />
                  {copiedId === sharePass.passId ? 'Portal text copied' : 'Copy for MyChart / Portal instead'}
                </button>
              </>
            )
          })()
        ) : null}
      </Modal>
    </div>
  )
}
