'use client'

import { createBrowserStore } from './browser-store'

export type SubjectRole = 'child' | 'teen' | 'self'

export type SubmittedBy = 'Parent' | 'Legal Guardian' | 'Other Caregiver' | 'Teen Self-Report'

export type FamilyProfile = {
  id: string
  name: string
  role: SubjectRole
  age: string
  dob: string
  weightKg: string
  weightLbs: string
  submittedBy: SubmittedBy
  consentNote: string
  allergies: string
  conditions: string
  activeMeds: string
  pharmacy: string
  pediatrician: string
}

export type FamilyProfileInput = Omit<FamilyProfile, 'id'>

export const ROLE_OPTIONS: { value: SubjectRole; label: string; hint: string }[] = [
  { value: 'child', label: 'Child', hint: 'Under 13 · caregiver completes intake' },
  { value: 'teen', label: 'Teen', hint: '13–17 · teen or caregiver may complete' },
  { value: 'self', label: 'Self', hint: 'Adult completing their own intake' },
]

export const SUBMITTED_BY_OPTIONS: SubmittedBy[] = [
  'Parent',
  'Legal Guardian',
  'Other Caregiver',
  'Teen Self-Report',
]

export const RELATIONSHIP_BY_ROLE: Record<SubjectRole, 'Child' | 'Self / Teen' | 'Family Member'> = {
  child: 'Child',
  teen: 'Self / Teen',
  self: 'Self / Teen',
}

export function roleLabel(role: SubjectRole): string {
  return ROLE_OPTIONS.find((item) => item.value === role)?.label ?? 'Child'
}

export const DEFAULT_CONSENT_NOTE: Record<SubmittedBy, string> = {
  Parent: 'I am the parent and confirm this intake is accurate. I consent to share it with the care team.',
  'Legal Guardian': 'I am the legal guardian and confirm this intake is accurate. I consent to share it with the care team.',
  'Other Caregiver': 'I am a caregiver authorized to share this intake for today’s visit.',
  'Teen Self-Report': 'Teen self-report. I consent to share this summary with the care team.',
}

export const EMPTY_PROFILE_DRAFT: FamilyProfileInput = {
  name: '',
  role: 'child',
  age: '',
  dob: '',
  weightKg: '',
  weightLbs: '',
  submittedBy: 'Parent',
  consentNote: '',
  allergies: '',
  conditions: '',
  activeMeds: '',
  pharmacy: '',
  pediatrician: '',
}

function round1(value: number) {
  return Math.round(value * 10) / 10
}

/** Keep lbs and kg in sync. Returns the cleaned pair. */
export function syncWeightPair(input: { weightLbs?: string; weightKg?: string }) {
  const lbsRaw = (input.weightLbs ?? '').replace(/[^\d.]/g, '')
  const kgRaw = (input.weightKg ?? '').replace(/[^\d.]/g, '')
  const lbs = lbsRaw ? Number(lbsRaw) : NaN
  const kg = kgRaw ? Number(kgRaw) : NaN
  if (Number.isFinite(lbs) && lbs > 0) {
    return { weightLbs: String(round1(lbs)).replace(/\.0$/, ''), weightKg: String(round1(lbs * 0.45359237)).replace(/\.0$/, '') }
  }
  if (Number.isFinite(kg) && kg > 0) {
    return { weightLbs: String(round1(kg / 0.45359237)).replace(/\.0$/, ''), weightKg: String(round1(kg)).replace(/\.0$/, '') }
  }
  return { weightLbs: '', weightKg: '' }
}

export function profileWeightText(profile: Pick<FamilyProfile, 'weightLbs' | 'weightKg'>): string {
  if (profile.weightLbs && profile.weightKg) return `${profile.weightLbs} lbs (${profile.weightKg} kg)`
  if (profile.weightLbs) return `${profile.weightLbs} lbs`
  if (profile.weightKg) return `${profile.weightKg} kg`
  return ''
}

/** Converts any saved or draft profile into a check-in weight string with a unit. */
export function profileWeightForPass(profile: Pick<FamilyProfile, 'weightLbs' | 'weightKg'>): string {
  if (profile.weightLbs) return `${profile.weightLbs} lbs`
  if (profile.weightKg) return `${profile.weightKg} kg`
  return ''
}

export function relationshipForRole(role: SubjectRole) {
  return RELATIONSHIP_BY_ROLE[role]
}

const SEED_PROFILES: FamilyProfile[] = [
  {
    id: 'FP-seed-noah',
    name: 'Noah Chen',
    role: 'child',
    age: '2',
    dob: '',
    weightKg: '12.7',
    weightLbs: '28',
    submittedBy: 'Parent',
    consentNote: DEFAULT_CONSENT_NOTE.Parent,
    allergies: 'None known',
    conditions: 'None',
    activeMeds: 'Albuterol inhaler 2 puffs as needed',
    pharmacy: 'CVS Pharmacy — Oak St',
    pediatrician: 'Dr. Elena Ruiz, MD',
  },
  {
    id: 'FP-seed-maya',
    name: 'Maya Patel',
    role: 'teen',
    age: '16',
    dob: '',
    weightKg: '53.5',
    weightLbs: '118',
    submittedBy: 'Teen Self-Report',
    consentNote: DEFAULT_CONSENT_NOTE['Teen Self-Report'],
    allergies: 'Penicillin',
    conditions: 'None',
    activeMeds: 'Ibuprofen 200 mg as needed · iron supplement',
    pharmacy: 'Walgreens — Main St',
    pediatrician: 'Dr. Samuel Okafor, MD',
  },
  {
    id: 'FP-seed-liam',
    name: 'Liam Rivera',
    role: 'child',
    age: '4',
    dob: '',
    weightKg: '15.9',
    weightLbs: '35',
    submittedBy: 'Parent',
    consentNote: DEFAULT_CONSENT_NOTE.Parent,
    allergies: 'None known',
    conditions: 'None',
    activeMeds: 'None',
    pharmacy: 'Rite Aid — River Rd',
    pediatrician: 'Dr. Elena Ruiz, MD',
  },
]

function clean(value: unknown, max: number) {
  return String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, max)
}

function normalizeProfile(value: unknown): FamilyProfile | null {
  if (!value || typeof value !== 'object') return null
  const v = value as Record<string, unknown>
  const name = clean(v.name, 60)
  if (!name) return null
  const role: SubjectRole = v.role === 'teen' || v.role === 'self' ? v.role : 'child'
  const submittedBy = SUBMITTED_BY_OPTIONS.includes(v.submittedBy as SubmittedBy)
    ? (v.submittedBy as SubmittedBy)
    : role === 'teen'
      ? 'Teen Self-Report'
      : 'Parent'
  const legacyLbs = clean(v.weightLbs, 8).replace(/[^\d.]/g, '')
  const legacyKg = clean(v.weightKg, 8).replace(/[^\d.]/g, '')
  const weight = syncWeightPair({ weightLbs: legacyLbs, weightKg: legacyKg })
  return {
    id: typeof v.id === 'string' && v.id ? v.id : makeProfileId(),
    name,
    role,
    age: clean(v.age, 14),
    dob: clean(v.dob, 16),
    weightKg: weight.weightKg,
    weightLbs: weight.weightLbs,
    submittedBy,
    consentNote: clean(v.consentNote, 220),
    allergies: clean(v.allergies, 120),
    conditions: clean(v.conditions, 140),
    activeMeds: clean(v.activeMeds, 160),
    pharmacy: clean(v.pharmacy, 100),
    pediatrician: clean(v.pediatrician, 100),
  }
}

function makeProfileId() {
  return `FP-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

const store = createBrowserStore<FamilyProfile[]>({
  anonKey: 'peditalk:family-profiles',
  suffix: 'family-profiles',
  fallback: SEED_PROFILES,
  parse: (value) => {
    if (value === null) return SEED_PROFILES
    if (!Array.isArray(value)) return SEED_PROFILES
    return value
      .map(normalizeProfile)
      .filter((item): item is FamilyProfile => Boolean(item))
      .slice(0, 12)
  },
})

const activeStore = createBrowserStore<string | null>({
  anonKey: 'peditalk:active-profile',
  suffix: 'active-profile',
  fallback: null,
  parse: (value) => (typeof value === 'string' && value ? value : null),
})

export function cleanProfileInput(input: FamilyProfileInput): FamilyProfileInput {
  const weight = syncWeightPair({ weightLbs: input.weightLbs, weightKg: input.weightKg })
  const role: SubjectRole = input.role === 'teen' || input.role === 'self' ? input.role : 'child'
  const submittedBy = SUBMITTED_BY_OPTIONS.includes(input.submittedBy) ? input.submittedBy : 'Parent'
  return {
    name: clean(input.name, 60),
    role,
    age: clean(input.age, 14),
    dob: clean(input.dob, 16),
    weightKg: weight.weightKg,
    weightLbs: weight.weightLbs,
    submittedBy,
    consentNote: clean(input.consentNote, 220),
    allergies: clean(input.allergies, 120),
    conditions: clean(input.conditions, 140),
    activeMeds: clean(input.activeMeds, 160),
    pharmacy: clean(input.pharmacy, 100),
    pediatrician: clean(input.pediatrician, 100),
  }
}

export function useFamilyProfiles() {
  const profiles = store.useStore()
  return {
    profiles,
    add(input: FamilyProfileInput) {
      const cleaned = cleanProfileInput(input)
      if (!cleaned.name) return null
      const profile: FamilyProfile = { ...cleaned, id: makeProfileId() }
      store.write([...store.read(), profile].slice(0, 12))
      return profile
    },
    update(id: string, input: FamilyProfileInput) {
      const cleaned = cleanProfileInput(input)
      if (!cleaned.name) return null
      let updated: FamilyProfile | null = null
      store.write(
        store.read().map((profile) => {
          if (profile.id !== id) return profile
          updated = { ...cleaned, id }
          return updated
        }),
      )
      return updated
    },
    remove(id: string) {
      store.write(store.read().filter((profile) => profile.id !== id))
    },
  }
}

/** Active profile shared across hero, check-in, and handoff views. */
export function useActiveProfile() {
  const activeId = activeStore.useStore()
  const { profiles } = useFamilyProfiles()
  const activeProfile = profiles.find((profile) => profile.id === activeId) ?? null
  return {
    activeId,
    activeProfile,
    setActiveId(id: string | null) {
      activeStore.write(id)
    },
  }
}
