'use client'

import { createBrowserStore } from './browser-store'

const EMPTY: Record<string, boolean> = {}

const store = createBrowserStore<Record<string, boolean>>({
  anonKey: 'peditalk:playbook-checklist',
  suffix: 'playbook',
  fallback: EMPTY,
  parse: (value) => {
    if (!value || typeof value !== 'object') return {}
    const out: Record<string, boolean> = {}
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      if (item === true) out[key] = true
    }
    return out
  },
})

export function usePlaybookChecklist() {
  const checked = store.useStore()
  return {
    checked,
    toggle(id: string) {
      const current = store.read()
      const next = { ...current }
      if (next[id]) delete next[id]
      else next[id] = true
      store.write(next)
    },
    reset() {
      store.write({})
    },
  }
}
