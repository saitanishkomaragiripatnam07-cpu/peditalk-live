'use client'

import { createBrowserStore } from './browser-store'

const EMPTY: string[] = []

const store = createBrowserStore<string[]>({
  anonKey: 'peditalk:pinned-questions',
  suffix: 'pinned',
  fallback: EMPTY,
  parse: (value) =>
    Array.isArray(value)
      ? value.filter((item): item is string => typeof item === 'string').map((item) => item.trim()).filter(Boolean).slice(0, 20)
      : [],
})

export function usePinnedQuestions() {
  const questions = store.useStore()
  return {
    questions,
    add(question: string) {
      const clean = question.trim().replace(/\s+/g, ' ').slice(0, 160)
      if (!clean) return
      const current = store.read()
      if (current.some((q) => q.toLowerCase() === clean.toLowerCase())) return
      store.write([...current, clean].slice(0, 20))
    },
    remove(question: string) {
      store.write(store.read().filter((q) => q !== question))
    },
    clear() {
      store.write([])
    },
  }
}
