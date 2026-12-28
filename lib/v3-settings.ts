'use client'

import { useCallback, useSyncExternalStore } from 'react'

export type ViewMode = 'simple' | 'clinician'

export type V3Settings = {
  mode: ViewMode
  demoMode: boolean
  guideBuddy: boolean
  specialtyId: string
}

const KEY = 'peditalk:v3-settings'

const DEFAULTS: V3Settings = {
  mode: 'simple',
  demoMode: false,
  guideBuddy: false,
  specialtyId: '',
}

let memory: V3Settings | null = null
const listeners = new Set<() => void>()

function parse(raw: unknown): V3Settings {
  if (!raw || typeof raw !== 'object') return DEFAULTS
  const value = raw as Partial<Record<keyof V3Settings, unknown>>
  return {
    mode: value.mode === 'clinician' ? 'clinician' : 'simple',
    demoMode: value.demoMode === true,
    guideBuddy: value.guideBuddy === true,
    specialtyId: typeof value.specialtyId === 'string' ? value.specialtyId.slice(0, 80) : '',
  }
}

function read(): V3Settings {
  if (typeof window === 'undefined') return DEFAULTS
  if (memory) return memory
  try {
    memory = parse(JSON.parse(window.localStorage.getItem(KEY) ?? 'null'))
  } catch {
    memory = DEFAULTS
  }
  return memory
}

function write(next: V3Settings) {
  memory = next
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* storage can be unavailable in private mode */
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (typeof window === 'undefined') return () => listeners.delete(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) {
      memory = null
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useV3Settings() {
  const settings = useSyncExternalStore(subscribe, read, () => DEFAULTS)
  const update = useCallback((patch: Partial<V3Settings>) => {
    write({ ...read(), ...patch })
  }, [])
  return { settings, update }
}
