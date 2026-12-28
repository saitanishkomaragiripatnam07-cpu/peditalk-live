'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Plus, Trash2, UserRoundPlus, Users, X } from 'lucide-react'
import { useFamilyProfiles, type FamilyProfile } from '@/lib/family-profiles'
import { parseWeight } from '@/lib/clinical'
import { cn } from '@/lib/utils'

export type ProfileDraft = {
  name: string
  age: string
  weightLbs: string
  allergies: string
  conditions: string
}

const EMPTY_DRAFT: ProfileDraft = {
  name: '',
  age: '',
  weightLbs: '',
  allergies: '',
  conditions: '',
}

function kgLabel(weightLbs: string) {
  const kg = parseWeight(`${weightLbs} lbs`).kg
  return kg ? `≈ ${kg} kg` : ''
}

export function FamilyProfileBar({
  current,
  onApply,
  className,
}: {
  current: ProfileDraft
  onApply: (profile: FamilyProfile) => void
  className?: string
}) {
  const { profiles, add, remove } = useFamilyProfiles()
  const [formOpen, setFormOpen] = useState(false)
  const [draft, setDraft] = useState<ProfileDraft>(EMPTY_DRAFT)
  const [error, setError] = useState<string | null>(null)
  const [savedFlash, setSavedFlash] = useState(false)

  const openFromCurrent = () => {
    setDraft({
      name: current.name.trim(),
      age: current.age.trim(),
      weightLbs: current.weightLbs.replace(/[^\d.]/g, ''),
      allergies: current.allergies.trim(),
      conditions: current.conditions.trim(),
    })
    setError(null)
    setFormOpen(true)
  }

  const saveDraft = () => {
    if (!draft.name.trim()) {
      setError('Add a name for this family profile.')
      return
    }
    const created = add({
      ...draft,
      role: 'child',
      dob: '',
      weightKg: '',
      submittedBy: 'Parent',
      consentNote: '',
      activeMeds: '',
      pharmacy: '',
      pediatrician: '',
    })
    if (!created) {
      setError('Add a name for this family profile.')
      return
    }
    setFormOpen(false)
    setDraft(EMPTY_DRAFT)
    setError(null)
    setSavedFlash(true)
    window.setTimeout(() => setSavedFlash(false), 1800)
  }

  const activeId = profiles.find(
    (p) => p.name.toLowerCase() === current.name.trim().toLowerCase() && p.age === current.age.trim(),
  )?.id

  return (
    <div className={cn('rounded-md border border-border bg-secondary/35 p-3.5 sm:p-4', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-muted-foreground">
          <Users className="size-4 text-primary" aria-hidden="true" />
          Family profiles
        </p>
        <button
          type="button"
          onClick={formOpen ? () => setFormOpen(false) : openFromCurrent}
          className="flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[11px] font-bold text-foreground transition-colors hover:border-primary/40"
        >
          {formOpen ? <X className="size-3.5" aria-hidden="true" /> : <UserRoundPlus className="size-3.5" aria-hidden="true" />}
          {formOpen ? 'Close' : 'Save profile'}
        </button>
      </div>

      {profiles.length > 0 ? (
        <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Saved family profiles">
          {profiles.map((profile) => {
            const isActive = profile.id === activeId
            return (
              <span
                key={profile.id}
                className={cn(
                  'inline-flex items-center overflow-hidden rounded-full border-2 transition-colors',
                  isActive ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground',
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    onApply(profile)
                    setError(null)
                  }}
                  aria-pressed={isActive}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-left text-xs font-bold"
                >
                  {isActive && <Check className="size-3.5 shrink-0" aria-hidden="true" />}
                  <span>{profile.name}</span>
                  {profile.age && <span className="opacity-70">{`· ${profile.age}`}</span>}
                </button>
                <button
                  type="button"
                  onClick={() => remove(profile.id)}
                  aria-label={`Remove profile ${profile.name}`}
                  className={cn(
                    'mr-1 rounded-full p-1 transition-colors',
                    isActive ? 'hover:bg-primary-foreground/20' : 'text-muted-foreground hover:bg-primary/15 hover:text-primary',
                  )}
                >
                  <Trash2 className="size-3" aria-hidden="true" />
                </button>
              </span>
            )
          })}
        </div>
      ) : (
        <p className="mt-1.5 text-[11px] font-medium leading-snug text-muted-foreground">
          Save each child&apos;s baseline info once. Tap a profile to autofill Step 1 in one click.
        </p>
      )}

      {savedFlash && (
        <p className="mt-2 flex items-center gap-1 text-[11px] font-bold text-primary" role="status">
          <Check className="size-3.5" aria-hidden="true" />
          Profile saved on this device.
        </p>
      )}

      <AnimatePresence initial={false}>
        {formOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="mt-3 flex flex-col gap-2.5 border-t border-border/70 pt-3">
              <div className="grid gap-2.5 sm:grid-cols-[1.3fr_0.6fr_0.9fr]">
                <label className="flex flex-col gap-1 text-[11px] font-bold">
                  Child&apos;s name
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value.slice(0, 60) }))}
                    placeholder="e.g., Maya Patel"
                    className="h-10 rounded-xl border-2 border-border bg-background px-3 text-sm font-medium outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-bold">
                  Age
                  <input
                    type="text"
                    value={draft.age}
                    onChange={(e) => setDraft((d) => ({ ...d, age: e.target.value.slice(0, 14) }))}
                    placeholder="e.g., 7"
                    className="h-10 rounded-xl border-2 border-border bg-background px-3 text-sm font-medium outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-bold">
                  <span className="flex items-center justify-between gap-2">
                    Weight (lbs)
                    <span className="font-mono text-[10px] font-bold text-primary">{kgLabel(draft.weightLbs)}</span>
                  </span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={draft.weightLbs}
                    onChange={(e) => setDraft((d) => ({ ...d, weightLbs: e.target.value.replace(/[^\d.]/g, '').slice(0, 6) }))}
                    placeholder="e.g., 55"
                    className="h-10 rounded-xl border-2 border-border bg-background px-3 text-sm font-medium outline-none focus:border-primary"
                  />
                </label>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <label className="flex flex-col gap-1 text-[11px] font-bold">
                  Allergies
                  <input
                    type="text"
                    value={draft.allergies}
                    onChange={(e) => setDraft((d) => ({ ...d, allergies: e.target.value.slice(0, 120) }))}
                    placeholder="e.g., Penicillin, None"
                    className="h-10 rounded-xl border-2 border-border bg-background px-3 text-sm font-medium outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-bold">
                  Chronic conditions
                  <input
                    type="text"
                    value={draft.conditions}
                    onChange={(e) => setDraft((d) => ({ ...d, conditions: e.target.value.slice(0, 140) }))}
                    placeholder="e.g., Asthma, eczema"
                    className="h-10 rounded-xl border-2 border-border bg-background px-3 text-sm font-medium outline-none focus:border-primary"
                  />
                </label>
              </div>
              {error && (
                <p role="alert" className="text-[11px] font-bold text-primary">
                  {error}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={saveDraft}
                  className="flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  Save profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormOpen(false)
                    setError(null)
                  }}
                  className="h-10 rounded-full border border-border bg-card px-4 text-xs font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
