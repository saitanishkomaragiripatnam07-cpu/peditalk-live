'use client'

import { createBrowserStore } from './browser-store'

export type FamilyProfile = {
  id: string
  name: string
  age: string
  weightLbs: string
  allergies: string
  conditions: string
}

export type FamilyProfileInput = Omit<FamilyProfile, 'id'>

const EMPTY: FamilyProfile[] = []

function isProfile(value: unknown): value is FamilyProfile {
  if (!value || typeof value !== 'object') return false
  const v = value as Record<string, unknown>
  return (
    typeof v.id === 'string' &&
    typeof v.name === 'string' &&
    typeof v.age === 'string' &&
    typeof v.weightLbs === 'string' &&
    typeof v.allergies === 'string' &&
    typeof v.conditions === 'string'
  )
}

const store = createBrowserStore<FamilyProfile[]>({
  anonKey: 'peditalk:family-profiles',
  suffix: 'family-profiles',
  fallback: EMPTY,
  parse: (value) => (Array.isArray(value) ? value.filter(isProfile).slice(0, 12) : []),
})

function makeProfileId() {
  return `FP-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

function clean(value: string, max: number) {
  return value.trim().replace(/\s+/g, ' ').slice(0, max)
}

export function useFamilyProfiles() {
  const profiles = store.useStore()
  return {
    profiles,
    add(input: FamilyProfileInput) {
      const name = clean(input.name, 60)
      if (!name) return null
      const profile: FamilyProfile = {
        id: makeProfileId(),
        name,
        age: clean(input.age, 14),
        weightLbs: clean(input.weightLbs, 8).replace(/[^\d.]/g, ''),
        allergies: clean(input.allergies, 120),
        conditions: clean(input.conditions, 140),
      }
      store.write([...store.read(), profile].slice(0, 12))
      return profile
    },
    update(id: string, input: FamilyProfileInput) {
      const name = clean(input.name, 60)
      if (!name) return
      store.write(
        store.read().map((profile) =>
          profile.id === id
            ? {
                ...profile,
                name,
                age: clean(input.age, 14),
                weightLbs: clean(input.weightLbs, 8).replace(/[^\d.]/g, ''),
                allergies: clean(input.allergies, 120),
                conditions: clean(input.conditions, 140),
              }
            : profile,
        ),
      )
    },
    remove(id: string) {
      store.write(store.read().filter((profile) => profile.id !== id))
    },
  }
}
