'use client'

import { useSyncExternalStore } from 'react'
import { scopedKey, subscribeProfile } from './session'

export function createBrowserStore<T>(opts: {
  anonKey: string
  suffix: string
  fallback: T
  parse: (value: unknown) => T
}) {
  let cache: T | null = null
  const listeners = new Set<() => void>()

  function read(): T {
    if (cache !== null) return cache
    if (typeof window === 'undefined') return opts.fallback
    try {
      cache = opts.parse(JSON.parse(window.localStorage.getItem(scopedKey(opts.anonKey, opts.suffix)) ?? 'null'))
    } catch {
      cache = opts.parse(null)
    }
    return cache
  }

  function write(next: T) {
    cache = next
    try {
      window.localStorage.setItem(scopedKey(opts.anonKey, opts.suffix), JSON.stringify(next))
    } catch {
      /* storage can be unavailable in private mode */
    }
    listeners.forEach((listener) => listener())
  }

  function subscribe(listener: () => void) {
    listeners.add(listener)
    if (typeof window === 'undefined') return () => listeners.delete(listener)
    const unsubProfile = subscribeProfile(() => {
      cache = null
      listener()
    })
    const onStorage = (event: StorageEvent) => {
      if (event.key === scopedKey(opts.anonKey, opts.suffix)) {
        cache = null
        listener()
      }
    }
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      unsubProfile()
      window.removeEventListener('storage', onStorage)
    }
  }

  function useStore() {
    return useSyncExternalStore(subscribe, read, () => opts.fallback)
  }

  return { read, write, useStore }
}
