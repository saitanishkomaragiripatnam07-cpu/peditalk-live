'use client'

import { useMemo, useRef, useState, type ChangeEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  BookOpen,
  CalendarDays,
  CalendarPlus,
  Camera,
  ChevronDown,
  ChevronUp,
  ImagePlus,
  NotebookPen,
  Pill,
  Plus,
  Stethoscope,
  Trash2,
} from 'lucide-react'
import { useVisitNotes } from '@/lib/visit-notes'
import { decoderTerms } from '@/lib/peditalk-data'
import { buildFollowUpIcs, downloadIcs } from '@/lib/ics'
import { PHOTO_LABELS, compressPhoto, usePhotoVault } from '@/lib/photo-vault'
import { cn } from '@/lib/utils'

/** Highlight plain-English decoder terms that appear in the clinician's words. */
function useDischargeTerms(text: string) {
  return useMemo(() => {
    const haystack = text.toLowerCase()
    if (!haystack.trim()) return []
    return decoderTerms
      .filter((item) => {
        const term = item.term.toLowerCase()
        const aka = item.aka?.toLowerCase()
        return haystack.includes(term) || (aka ? haystack.includes(aka) : false)
      })
      .slice(0, 4)
  }, [text])
}

function PhotoVisitVault({ passId }: { passId: string }) {
  const vault = usePhotoVault(passId)
  const inputRef = useRef<HTMLInputElement>(null)
  const [label, setLabel] = useState(PHOTO_LABELS[0])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file (JPG, PNG, or HEIC-converted photo).')
      return
    }
    if (file.size > 12 * 1024 * 1024) {
      setError('That photo is over 12 MB. Choose a smaller one.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const dataUrl = await compressPhoto(file)
      const added = vault.add(dataUrl, label)
      if (!added) setError('You can keep up to 3 photos per pass.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add this photo.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-2.5 rounded-md border border-border bg-secondary/30 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[11px] font-extrabold">
          <Camera className="size-3.5 text-primary" aria-hidden="true" />
          Photo Visit Vault
          <span className="font-mono text-[10px] font-bold text-muted-foreground">{vault.photos.length}/3</span>
        </span>
        <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Local only</span>
      </div>
      <p className="text-[10.5px] font-medium leading-snug text-muted-foreground">
        Up to 3 timestamped photos with a body-pin label. They stay in this browser. A photo goes into a clinic handoff
        only when you mark “Share in handoff” and turn on photo sharing.
      </p>

      {vault.photos.length > 0 && (
        <ul className="flex flex-col gap-2">
          {vault.photos.map((photo) => (
            <li key={photo.id} className="flex gap-2.5 rounded-xl bg-card p-2 ring-1 ring-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.dataUrl}
                alt={`${photo.label} photo taken ${photo.takenAt}`}
                className="size-16 shrink-0 rounded-lg object-cover"
              />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-center gap-1.5">
                  <select
                    value={photo.label}
                    onChange={(e) => vault.update(photo.id, { label: e.target.value })}
                    aria-label="Body-pin label"
                    className="h-8 min-w-0 flex-1 rounded-lg border border-border bg-background px-2 text-[11px] font-bold outline-none focus:border-primary"
                  >
                    {PHOTO_LABELS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => vault.remove(photo.id)}
                    aria-label="Remove photo"
                    className="flex size-8 shrink-0 items-center justify-center rounded-full text-primary hover:bg-primary/10"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
                <input
                  type="text"
                  value={photo.note}
                  onChange={(e) => vault.update(photo.id, { note: e.target.value.slice(0, 140) })}
                  placeholder="Short note (e.g., rash behind left knee)"
                  aria-label="Photo note"
                  className="h-8 rounded-lg border border-border bg-background px-2 text-[11px] font-medium outline-none focus:border-primary"
                />
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-mono text-[9.5px] font-semibold text-muted-foreground">{photo.takenAt}</span>
                  <label className="flex items-center gap-1.5 text-[10px] font-bold">
                    <input
                      type="checkbox"
                      checked={photo.shareInHandoff}
                      onChange={(e) => vault.update(photo.id, { shareInHandoff: e.target.checked })}
                      className="size-3.5 accent-[#059669]"
                    />
                    Share in handoff
                  </label>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {vault.canAdd && (
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            aria-label="Body-pin label for the next photo"
            className="h-9 min-w-0 flex-1 rounded-full border-2 border-border bg-background px-3 text-[11px] font-bold outline-none focus:border-primary"
          >
            {PHOTO_LABELS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-primary px-3.5 text-[11px] font-bold text-primary-foreground disabled:opacity-60"
          >
            <ImagePlus className="size-3.5" aria-hidden="true" />
            {busy ? 'Adding…' : 'Add photo'}
          </button>
          <input ref={inputRef} type="file" accept="image/*" onChange={onFile} className="sr-only" aria-label="Add visit photo" />
        </div>
      )}
      {error && (
        <p role="alert" className="text-[10.5px] font-bold text-primary">
          {error}
        </p>
      )}
    </div>
  )
}

export function VisitNotesDrawer({ passId, className }: { passId: string; className?: string }) {
  const [open, setOpen] = useState(false)
  const { note, hasNote, update, addMedication, updateMedication, removeMedication } = useVisitNotes(passId)
  const dischargeText = [
    note.diagnosis,
    note.notes,
    ...note.medications.map((med) => `${med.name} ${med.schedule}`),
  ].join(' ')
  const matches = useDischargeTerms(dischargeText)

  const downloadFollowUp = () => {
    const ics = buildFollowUpIcs({
      date: note.followUpDate,
      title: note.diagnosis.trim() ? `Follow-up visit — ${note.diagnosis.trim().slice(0, 60)}` : 'Follow-up pediatric visit',
      description: [
        note.notes,
        ...note.medications.map((med) => `${med.name} ${med.dose} ${med.schedule}`.trim()),
        `PediTalk pass ${passId}`,
      ]
        .filter(Boolean)
        .join('\n'),
      passId,
    })
    if (ics) downloadIcs(`peditalk-followup-${passId}.ics`, ics)
  }

  return (
    <div
      className={cn(
        'w-full max-w-sm overflow-hidden rounded-md border border-border bg-card',
        hasNote && 'border-primary/35',
        className,
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-secondary/40"
      >
        <span className="flex items-center gap-2">
          <span
            className={cn(
              'flex size-8 shrink-0 items-center justify-center rounded-xl',
              hasNote ? 'bg-primary/12 text-primary' : 'bg-secondary text-muted-foreground',
            )}
          >
            <NotebookPen className="size-4" aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="text-xs font-extrabold text-foreground">After the Visit</span>
            <span className="text-[10.5px] font-semibold text-muted-foreground">
              {hasNote ? "Doctor's orders, photos & meds saved" : 'Log diagnosis, meds, photos & follow-up'}
            </span>
          </span>
        </span>
        {open ? (
          <ChevronUp className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        ) : (
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-3 border-t border-border px-4 py-3.5">
              <label className="flex flex-col gap-1 text-[11px] font-bold">
                <span className="flex items-center gap-1.5">
                  <Stethoscope className="size-3.5 text-primary" aria-hidden="true" />
                  What the pediatrician diagnosed
                </span>
                <textarea
                  value={note.diagnosis}
                  onChange={(e) => update({ diagnosis: e.target.value.slice(0, 240) })}
                  rows={2}
                  placeholder="e.g., Viral throat infection; no antibiotics needed"
                  className="resize-none rounded-xl border-2 border-border bg-background px-3 py-2 text-xs font-medium leading-relaxed outline-none focus:border-primary"
                />
              </label>

              {/* Discharge-to-Decoder highlighting */}
              {matches.length > 0 && (
                <div className="flex flex-col gap-2 rounded-md border border-primary/30 bg-primary/[0.06] p-3">
                  <p className="flex items-center gap-1.5 font-mono text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-primary">
                    <BookOpen className="size-3.5" aria-hidden="true" />
                    Decoder · words from your discharge notes
                  </p>
                  {matches.map((item) => (
                    <div key={item.term} className="rounded-xl bg-card p-2.5 ring-1 ring-border">
                      <p className="text-[11.5px] font-extrabold">
                        {item.term}
                        {item.aka ? <span className="font-semibold text-muted-foreground"> · {item.aka}</span> : null}
                      </p>
                      <p className="mt-0.5 text-[10.5px] font-medium leading-relaxed text-foreground/85">{item.meaning}</p>
                    </div>
                  ))}
                  <p className="text-[9.5px] leading-snug text-muted-foreground">
                    Plain-English glossary only — follow the clinician’s instructions and call with questions.
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[11px] font-bold">
                    <Pill className="size-3.5 text-primary" aria-hidden="true" />
                    Prescribed medications &amp; dosing
                  </span>
                  <button
                    type="button"
                    onClick={addMedication}
                    className="flex h-8 items-center gap-1 rounded-full bg-primary px-2.5 text-[10.5px] font-bold text-primary-foreground"
                  >
                    <Plus className="size-3" aria-hidden="true" />
                    Add med
                  </button>
                </div>
                {note.medications.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border px-3 py-2 text-[10.5px] font-medium text-muted-foreground">
                    No medications logged yet. Add each medicine, dose, and schedule.
                  </p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {note.medications.map((med) => (
                      <li key={med.id} className="flex flex-col gap-1.5 rounded-xl bg-secondary/35 p-2.5">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={med.name}
                            onChange={(e) => updateMedication(med.id, { name: e.target.value.slice(0, 60) })}
                            placeholder="Medication name"
                            aria-label="Medication name"
                            className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-background px-2.5 text-xs font-semibold outline-none focus:border-primary"
                          />
                          <button
                            type="button"
                            onClick={() => removeMedication(med.id)}
                            aria-label="Remove medication"
                            className="flex size-8 shrink-0 items-center justify-center rounded-full text-primary transition-colors hover:bg-primary/10"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <input
                            type="text"
                            value={med.dose}
                            onChange={(e) => updateMedication(med.id, { dose: e.target.value.slice(0, 40) })}
                            placeholder="Dose (e.g., 5 mL)"
                            aria-label="Medication dose"
                            className="h-9 rounded-lg border border-border bg-background px-2.5 text-xs font-medium outline-none focus:border-primary"
                          />
                          <input
                            type="text"
                            value={med.schedule}
                            onChange={(e) => updateMedication(med.id, { schedule: e.target.value.slice(0, 60) })}
                            placeholder="Schedule (e.g., 2x daily)"
                            aria-label="Medication schedule"
                            className="h-9 rounded-lg border border-border bg-background px-2.5 text-xs font-medium outline-none focus:border-primary"
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <label className="flex flex-col gap-1 text-[11px] font-bold">
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="size-3.5 text-primary" aria-hidden="true" />
                  Follow-up date
                </span>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={note.followUpDate}
                    onChange={(e) => update({ followUpDate: e.target.value.slice(0, 10) })}
                    className="h-10 flex-1 rounded-xl border-2 border-border bg-background px-3 text-xs font-semibold outline-none focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={downloadFollowUp}
                    disabled={!note.followUpDate}
                    className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-primary px-3 text-[11px] font-bold text-primary-foreground disabled:opacity-40"
                  >
                    <CalendarPlus className="size-3.5" aria-hidden="true" />
                    Add to calendar (.ics)
                  </button>
                </div>
                <span className="text-[9.5px] font-medium leading-snug text-muted-foreground">
                  Downloads a 1-tap calendar reminder for the follow-up visit.
                </span>
              </label>

              <label className="flex flex-col gap-1 text-[11px] font-bold">
                Other instructions / notes
                <textarea
                  value={note.notes}
                  onChange={(e) => update({ notes: e.target.value.slice(0, 300) })}
                  rows={2}
                  placeholder="e.g., Rest 48 hours, return if fever lasts past 3 days"
                  className="resize-none rounded-xl border-2 border-border bg-background px-3 py-2 text-xs font-medium leading-relaxed outline-none focus:border-primary"
                />
              </label>

              <PhotoVisitVault passId={passId} />

              <p className="flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground">
                <span
                  className={cn('size-1.5 rounded-full', hasNote ? 'bg-primary' : 'bg-border')}
                  aria-hidden="true"
                />
                {hasNote ? 'Saved automatically on this device.' : 'Changes save automatically on this device.'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
