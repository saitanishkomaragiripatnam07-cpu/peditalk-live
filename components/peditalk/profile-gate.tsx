'use client'

import { useEffect, useState } from 'react'
import { Check, Plus, ShieldCheck, Trash2, UserRoundPlus, X } from 'lucide-react'
import { Modal } from './modal'
import {
  DEFAULT_CONSENT_NOTE,
  EMPTY_PROFILE_DRAFT,
  ROLE_OPTIONS,
  SUBMITTED_BY_OPTIONS,
  cleanProfileInput,
  profileWeightText,
  syncWeightPair,
  useActiveProfile,
  useFamilyProfiles,
  type FamilyProfile,
  type FamilyProfileInput,
  type SubjectRole,
  type SubmittedBy,
} from '@/lib/family-profiles'
import { cn } from '@/lib/utils'

const inputClass =
  'h-10 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-sm font-medium text-[#0F172A] outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[#0F766E]'
const labelClass = 'flex flex-col gap-1 text-[11px] font-bold text-[#0F172A]'

export function ProfileGate({
  open,
  onClose,
  initialProfile,
  initialDraft,
  intentLabel,
  confirmLabel = 'Confirm profile & continue',
  onConfirm,
}: {
  open: boolean
  onClose: () => void
  initialProfile?: FamilyProfile | null
  initialDraft?: Partial<FamilyProfileInput> | null
  intentLabel?: string
  confirmLabel?: string
  onConfirm: (profile: FamilyProfile, input: FamilyProfileInput) => void
}) {
  const { profiles, add, update, remove } = useFamilyProfiles()
  const { activeId, setActiveId } = useActiveProfile()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draft, setDraft] = useState<FamilyProfileInput>(EMPTY_PROFILE_DRAFT)
  const [error, setError] = useState<string | null>(null)
  const [savedFlash, setSavedFlash] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setError(null)
    setSavedFlash(null)
    const byId = initialProfile ? profiles.find((item) => item.id === initialProfile.id) : null
    const byName = initialDraft?.name
      ? profiles.find((item) => item.name.toLowerCase() === initialDraft.name?.trim().toLowerCase())
      : null
    const byActive = activeId ? profiles.find((item) => item.id === activeId) : null
    const chosen = byId ?? byName ?? (initialDraft?.name ? null : byActive) ?? null
    if (chosen) {
      const { id: _id, ...rest } = chosen
      setSelectedId(chosen.id)
      setDraft(initialDraft ? { ...rest, ...initialDraft, role: initialDraft.role ?? rest.role } : rest)
    } else if (initialDraft?.name) {
      const base: FamilyProfileInput = {
        ...EMPTY_PROFILE_DRAFT,
        ...initialDraft,
        role: initialDraft.role ?? 'child',
        submittedBy: initialDraft.submittedBy ?? 'Parent',
        consentNote: initialDraft.consentNote ?? DEFAULT_CONSENT_NOTE.Parent,
      }
      const weight = syncWeightPair({ weightLbs: base.weightLbs, weightKg: base.weightKg })
      setSelectedId('new')
      setDraft({ ...base, ...weight })
    } else {
      setSelectedId(null)
      setDraft(EMPTY_PROFILE_DRAFT)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialProfile?.id, initialDraft?.name, activeId])

  const selectProfile = (profile: FamilyProfile) => {
    const { id: _id, ...rest } = profile
    setSelectedId(profile.id)
    setDraft(rest)
    setError(null)
    setSavedFlash(null)
  }

  const addNew = () => {
    setSelectedId('new')
    setDraft({
      ...EMPTY_PROFILE_DRAFT,
      submittedBy: 'Parent',
      consentNote: DEFAULT_CONSENT_NOTE.Parent,
    })
    setError(null)
    setSavedFlash(null)
  }

  const setField = <K extends keyof FamilyProfileInput>(key: K, value: FamilyProfileInput[K]) => {
    setDraft((current) => {
      const next = { ...current, [key]: value }
      if (key === 'weightLbs' || key === 'weightKg') {
        const target = String(value)
        if (!target) return { ...next, weightLbs: '', weightKg: '' }
        const pair = syncWeightPair({
          weightLbs: key === 'weightLbs' ? target : '',
          weightKg: key === 'weightKg' ? target : '',
        })
        return { ...next, ...pair }
      }
      if (key === 'submittedBy') {
        const submitted = value as SubmittedBy
        const wasDefault = !current.consentNote || Object.values(DEFAULT_CONSENT_NOTE).includes(current.consentNote)
        if (wasDefault) next.consentNote = DEFAULT_CONSENT_NOTE[submitted]
      }
      if (key === 'role') {
        const role = value as SubjectRole
        if (role === 'child' && current.submittedBy === 'Teen Self-Report') {
          next.submittedBy = 'Parent'
          next.consentNote = DEFAULT_CONSENT_NOTE.Parent
        }
      }
      return next
    })
    setError(null)
    setSavedFlash(null)
  }

  const persistDraft = (): FamilyProfile | null => {
    const cleaned = cleanProfileInput(draft)
    if (!cleaned.name) {
      setError('Add the child, teen, or self name so the care team knows who this is for.')
      return null
    }
    if (!cleaned.consentNote || cleaned.consentNote.trim().length < 4) {
      setError('Add a short consent or proxy note before continuing.')
      return null
    }
    if (selectedId && selectedId !== 'new') {
      const updated = update(selectedId, cleaned)
      if (updated) return updated
    }
    const created = add(cleaned)
    if (!created) {
      setError('Could not save this profile. Check the name and try again.')
      return null
    }
    setSelectedId(created.id)
    return created
  }

  const saveOnly = () => {
    const saved = persistDraft()
    if (!saved) return
    setSavedFlash(`Saved ${saved.name} on this device.`)
  }

  const confirm = () => {
    const saved = persistDraft()
    if (!saved) return
    setActiveId(saved.id)
    onConfirm(saved, cleanProfileInput(draft))
  }

  const removeProfile = (profile: FamilyProfile) => {
    remove(profile.id)
    if (selectedId === profile.id) {
      setSelectedId(null)
      setDraft(EMPTY_PROFILE_DRAFT)
    }
    if (activeId === profile.id) setActiveId(null)
  }

  const selectedProfile = profiles.find((item) => item.id === selectedId) ?? null
  const isNew = selectedId === 'new' || !selectedId

  return (
    <Modal open={open} onClose={onClose} labelledBy="profile-gate-title" wide>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#0F766E]">
            Profile &amp; relationship gate
          </p>
          <h2 id="profile-gate-title" className="mt-0.5 text-2xl font-extrabold tracking-tight text-[#0F172A]">
            {intentLabel || 'Who is this pass for?'}
          </h2>
          <p className="mt-1 text-xs font-medium leading-relaxed text-[#475569]">
            Confirm the subject, the person submitting, and the baseline record before PediTalk generates or opens a pass.
            Saved on this device only.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close profile gate"
          className="flex size-9 shrink-0 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#0F766E] hover:text-[#0F766E]"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-[220px_1fr]">
        {/* Saved profile list */}
        <div className="flex flex-col">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#475569]">Saved profiles</p>
          <div className="mt-1.5 flex flex-col divide-y divide-[#F1F5F9] border-y border-[#E2E8F0]">
            {profiles.map((profile) => {
              const active = profile.id === selectedId
              return (
                <div key={profile.id} className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => selectProfile(profile)}
                    aria-pressed={active}
                    className={cn(
                      'flex min-w-0 flex-1 items-start gap-2 py-2.5 text-left transition-colors duration-150 ease-out',
                      active ? 'text-[#0F766E]' : 'text-[#0F172A] hover:text-[#0F766E]',
                    )}
                  >
                    <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center" aria-hidden="true">
                      {active && <Check className="size-3.5" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-extrabold">{profile.name}</span>
                      <span className="block truncate text-[10.5px] font-semibold text-[#475569]">
                        {ROLE_OPTIONS.find((r) => r.value === profile.role)?.label ?? 'Child'}
                        {profile.age ? ` · Age ${profile.age}` : ''}
                        {profile.weightLbs ? ` · ${profile.weightLbs} lbs` : ''}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeProfile(profile)}
                    aria-label={`Remove profile ${profile.name}`}
                    className="rounded p-1.5 text-[#94A3B8] transition-colors hover:text-[#B91C1C]"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              )
            })}
          </div>
          <button
            type="button"
            onClick={addNew}
            aria-pressed={selectedId === 'new'}
            className={cn(
              'mt-2 flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-bold transition-colors duration-150 ease-out',
              selectedId === 'new'
                ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]'
                : 'border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#0F766E] hover:text-[#0F766E]',
            )}
          >
            <UserRoundPlus className="size-3.5" aria-hidden="true" />
            + Add Child/Teen Profile
          </button>
        </div>

        {/* Editor */}
        <div className="flex flex-col gap-4">
          {isNew && (
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#0F766E]">
              <Plus className="size-3.5" aria-hidden="true" />
              New Child/Teen Profile
            </p>
          )}
          {selectedProfile && (
            <p className="text-[11px] font-semibold text-[#475569]">
              Editing saved profile · {profileWeightText(selectedProfile) || 'No weight on file'}
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-[1.4fr_0.7fr_0.9fr]">
            <label className={labelClass}>
              Child / teen / self name *
              <input
                type="text"
                value={draft.name}
                onChange={(event) => setField('name', event.target.value.slice(0, 60))}
                placeholder="e.g., Noah Chen"
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Age
              <input
                type="text"
                value={draft.age}
                onChange={(event) => setField('age', event.target.value.slice(0, 14))}
                placeholder="e.g., 4"
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Date of birth
              <input
                type="date"
                value={draft.dob}
                onChange={(event) => setField('dob', event.target.value.slice(0, 16))}
                className={inputClass}
              />
            </label>
          </div>

          <fieldset className="flex flex-col gap-1.5">
            <legend className="text-[11px] font-bold text-[#0F172A]">Subject role *</legend>
            <div className="grid gap-2 sm:grid-cols-3" role="group" aria-label="Subject role">
              {ROLE_OPTIONS.map((option) => {
                const active = draft.role === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setField('role', option.value)}
                    aria-pressed={active}
                    className={cn(
                      'flex flex-col items-start gap-0.5 rounded-md border px-3 py-2 text-left transition-colors duration-150 ease-out',
                      active
                        ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F172A]'
                        : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#94A3B8]',
                    )}
                  >
                    <span className="text-xs font-extrabold">{option.label}</span>
                    <span className="text-[10px] font-medium leading-snug text-[#475569]">{option.hint}</span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className={labelClass}>
              Weight (lbs)
              <input
                type="text"
                inputMode="decimal"
                value={draft.weightLbs}
                onChange={(event) => setField('weightLbs', event.target.value.replace(/[^\d.]/g, '').slice(0, 6))}
                placeholder="e.g., 28"
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Weight (kg)
              <input
                type="text"
                inputMode="decimal"
                value={draft.weightKg}
                onChange={(event) => setField('weightKg', event.target.value.replace(/[^\d.]/g, '').slice(0, 6))}
                placeholder="e.g., 12.7"
                className={inputClass}
              />
            </label>
          </div>

          <fieldset className="flex flex-col gap-1.5">
            <legend className="text-[11px] font-bold text-[#0F172A]">Submitted by *</legend>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Submitted by">
              {SUBMITTED_BY_OPTIONS.map((option) => {
                const active = draft.submittedBy === option
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setField('submittedBy', option)}
                    aria-pressed={active}
                    className={cn(
                      'h-9 rounded-md border px-3 text-[11px] font-bold transition-colors duration-150 ease-out',
                      active
                        ? 'border-[#0F766E] bg-[#0F766E] text-white'
                        : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#94A3B8] hover:text-[#0F172A]',
                    )}
                  >
                    {option}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <label className={labelClass}>
            Consent / proxy note *
            <textarea
              value={draft.consentNote}
              onChange={(event) => setField('consentNote', event.target.value.slice(0, 220))}
              rows={2}
              placeholder="Short note: who is submitting and that they consent to share this intake."
              className="w-full resize-none rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm font-medium text-[#0F172A] outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[#0F766E]"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className={labelClass}>
              Known allergies
              <input
                type="text"
                value={draft.allergies}
                onChange={(event) => setField('allergies', event.target.value.slice(0, 120))}
                placeholder="e.g., Penicillin, None known"
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Chronic conditions
              <input
                type="text"
                value={draft.conditions}
                onChange={(event) => setField('conditions', event.target.value.slice(0, 140))}
                placeholder="e.g., Asthma, eczema"
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Active medications
              <input
                type="text"
                value={draft.activeMeds}
                onChange={(event) => setField('activeMeds', event.target.value.slice(0, 160))}
                placeholder="e.g., Albuterol inhaler as needed"
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Preferred pharmacy
              <input
                type="text"
                value={draft.pharmacy}
                onChange={(event) => setField('pharmacy', event.target.value.slice(0, 100))}
                placeholder="e.g., CVS Pharmacy — Oak St"
                className={inputClass}
              />
            </label>
            <label className={cn(labelClass, 'sm:col-span-2')}>
              Primary pediatrician
              <input
                type="text"
                value={draft.pediatrician}
                onChange={(event) => setField('pediatrician', event.target.value.slice(0, 100))}
                placeholder="e.g., Dr. Elena Ruiz, MD"
                className={inputClass}
              />
            </label>
          </div>

          {error && (
            <p role="alert" className="text-xs font-bold text-[#B91C1C]">
              {error}
            </p>
          )}
          {savedFlash && (
            <p role="status" className="flex items-center gap-1.5 text-xs font-bold text-[#0F766E]">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {savedFlash}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 border-t border-[#F1F5F9] pt-3">
            <button
              type="button"
              onClick={confirm}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[#0F766E] px-4 text-xs font-bold text-white transition-colors duration-150 ease-out hover:bg-[#115E59]"
            >
              <Check className="size-4" aria-hidden="true" />
              {confirmLabel}
            </button>
            <button
              type="button"
              onClick={saveOnly}
              className="inline-flex h-10 items-center rounded-md border border-[#E2E8F0] bg-white px-4 text-xs font-bold text-[#0F172A] transition-colors duration-150 ease-out hover:border-[#0F766E] hover:text-[#0F766E]"
            >
              Save profile only
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 items-center rounded-md px-3 text-xs font-bold text-[#475569] hover:text-[#0F172A]"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
