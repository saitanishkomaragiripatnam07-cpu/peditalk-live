'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CalendarDays, ChevronDown, ChevronUp, NotebookPen, Pill, Plus, Stethoscope, Trash2 } from 'lucide-react'
import { useVisitNotes } from '@/lib/visit-notes'
import { cn } from '@/lib/utils'

export function VisitNotesDrawer({ passId, className }: { passId: string; className?: string }) {
  const [open, setOpen] = useState(false)
  const { note, hasNote, update, addMedication, updateMedication, removeMedication } = useVisitNotes(passId)

  return (
    <div
      className={cn(
        'w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-card shadow-sm',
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
              {hasNote ? "Doctor's orders & meds saved" : "Log diagnosis, meds & follow-up"}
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
                            className="flex size-8 shrink-0 items-center justify-center rounded-full text-coral transition-colors hover:bg-coral/10"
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
                <input
                  type="date"
                  value={note.followUpDate}
                  onChange={(e) => update({ followUpDate: e.target.value.slice(0, 10) })}
                  className="h-10 rounded-xl border-2 border-border bg-background px-3 text-xs font-semibold outline-none focus:border-primary"
                />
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
