'use client'

import { createBrowserStore } from './browser-store'

export type VisitMed = {
  id: string
  name: string
  dose: string
  schedule: string
}

export type VisitNote = {
  diagnosis: string
  medications: VisitMed[]
  followUpDate: string
  notes: string
}

const EMPTY_NOTES: Record<string, VisitNote> = {}
export const EMPTY_VISIT_NOTE: VisitNote = {
  diagnosis: '',
  medications: [],
  followUpDate: '',
  notes: '',
}

function isMed(value: unknown): value is VisitMed {
  if (!value || typeof value !== 'object') return false
  const v = value as Record<string, unknown>
  return (
    typeof v.id === 'string' &&
    typeof v.name === 'string' &&
    typeof v.dose === 'string' &&
    typeof v.schedule === 'string'
  )
}

function isNote(value: unknown): value is VisitNote {
  if (!value || typeof value !== 'object') return false
  const v = value as Record<string, unknown>
  return (
    typeof v.diagnosis === 'string' &&
    typeof v.followUpDate === 'string' &&
    typeof v.notes === 'string' &&
    Array.isArray(v.medications) &&
    v.medications.every(isMed)
  )
}

const store = createBrowserStore<Record<string, VisitNote>>({
  anonKey: 'peditalk:visit-notes',
  suffix: 'visit-notes',
  fallback: EMPTY_NOTES,
  parse: (value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
    const out: Record<string, VisitNote> = {}
    for (const [passId, note] of Object.entries(value as Record<string, unknown>)) {
      if (isNote(note)) out[passId] = note
    }
    return out
  },
})

export function makeMedId() {
  return `M-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`
}

export function hasVisitNote(note: VisitNote): boolean {
  return Boolean(note.diagnosis.trim() || note.notes.trim() || note.followUpDate.trim() || note.medications.length > 0)
}

export function removeVisitNote(passId: string) {
  const current = store.read()
  if (!(passId in current)) return
  const next = { ...current }
  delete next[passId]
  store.write(next)
}

export function useVisitNotes(passId: string) {
  const all = store.useStore()
  const note = all[passId] ?? EMPTY_VISIT_NOTE
  const update = (patch: Partial<VisitNote>) => {
    const current = store.read()
    const base = current[passId] ?? EMPTY_VISIT_NOTE
    store.write({ ...current, [passId]: { ...base, ...patch } })
  }
  return {
    note,
    hasNote: hasVisitNote(note),
    update,
    addMedication: () => {
      const current = store.read()
      const base = current[passId] ?? EMPTY_VISIT_NOTE
      const med: VisitMed = { id: makeMedId(), name: '', dose: '', schedule: '' }
      store.write({ ...current, [passId]: { ...base, medications: [...base.medications, med] } })
    },
    updateMedication: (id: string, patch: Partial<Omit<VisitMed, 'id'>>) => {
      const current = store.read()
      const base = current[passId] ?? EMPTY_VISIT_NOTE
      store.write({
        ...current,
        [passId]: {
          ...base,
          medications: base.medications.map((med) => (med.id === id ? { ...med, ...patch } : med)),
        },
      })
    },
    removeMedication: (id: string) => {
      const current = store.read()
      const base = current[passId] ?? EMPTY_VISIT_NOTE
      store.write({
        ...current,
        [passId]: { ...base, medications: base.medications.filter((med) => med.id !== id) },
      })
    },
  }
}
