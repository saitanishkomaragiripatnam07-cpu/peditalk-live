'use client'

import type { PassData } from '@/components/peditalk/pass-card'
import { createBrowserStore } from './browser-store'

const EMPTY: PassData[] = []

function isStringArray(value: unknown) {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isPass(value: unknown): value is PassData {
  if (!value || typeof value !== 'object') return false
  const v = value as Record<string, unknown>
  const required = ['concern', 'duration', 'question', 'passId', 'date'].every((key) => typeof v[key] === 'string')
  if (!required) return false
  const optionalStrings = [
    'patientName',
    'age',
    'relationship',
    'weight',
    'description',
    'course',
    'triggers',
    'relievers',
    'temperature',
    'medsTried',
    'allergies',
    'conditions',
    'extraQuestion',
    'visitGoal',
    'time',
    'category',
    'note',
    'vitals',
  ]
  for (const key of optionalStrings) {
    if (v[key] != null && typeof v[key] !== 'string') return false
  }
  const optionalArrays = ['categories', 'customSymptoms', 'redFlags', 'pinnedQuestions']
  for (const key of optionalArrays) {
    if (v[key] != null && !isStringArray(v[key])) return false
  }
  if (v.severity != null && typeof v.severity !== 'number') return false
  return true
}

const store = createBrowserStore<PassData[]>({
  anonKey: 'peditalk:saved-passes',
  suffix: 'passes',
  fallback: EMPTY,
  parse: (value) => (Array.isArray(value) ? value.filter(isPass) : []),
})

export function useSavedPasses() {
  const passes = store.useStore()
  return {
    passes,
    isSaved: (id: string) => passes.some((pass) => pass.passId === id),
    save: (pass: PassData) => {
      const current = store.read()
      const idx = current.findIndex((item) => item.passId === pass.passId)
      if (idx >= 0) {
        const next = [...current]
        next[idx] = pass
        store.write(next)
        return
      }
      store.write([pass, ...current].slice(0, 30))
    },
    remove: (id: string) => store.write(store.read().filter((pass) => pass.passId !== id)),
  }
}
