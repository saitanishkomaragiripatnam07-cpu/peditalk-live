'use client'

import { useSyncExternalStore } from 'react'

export type Subscriber = {
  name: string
  email: string
  at: string
}

/** Replace YOUR_FORM_ID, or set NEXT_PUBLIC_FORMSPREE_ENDPOINT, to deliver the digest. */
export const FORMSPREE_ENDPOINT =
  process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT || 'https://formspree.io/f/YOUR_FORM_ID'

const KEY = 'peditalk:subscribers'
const EMPTY: Subscriber[] = []
const listeners = new Set<() => void>()
let cache: Subscriber[] | null = null

export function formspreeReady() {
  return !FORMSPREE_ENDPOINT.includes('YOUR_FORM_ID')
}

function isSubscriber(value: unknown): value is Subscriber {
  if (!value || typeof value !== 'object') return false
  const v = value as Record<string, unknown>
  return typeof v.name === 'string' && typeof v.email === 'string' && typeof v.at === 'string'
}

function read(): Subscriber[] {
  if (cache) return cache
  if (typeof window === 'undefined') return EMPTY
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) ?? '[]')
    cache = Array.isArray(parsed) ? parsed.filter(isSubscriber) : []
  } catch {
    cache = []
  }
  return cache
}

function write(next: Subscriber[]) {
  cache = next
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* keep the in-memory list even if storage is full */
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (typeof window === 'undefined') return () => listeners.delete(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) {
      cache = null
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useSubscribers() {
  return useSyncExternalStore(subscribe, read, () => EMPTY)
}

export function saveSubscriber(name: string, email: string) {
  const next = { name: name.trim(), email: email.trim(), at: new Date().toISOString() }
  const current = read().filter((row) => row.email.toLowerCase() !== next.email.toLowerCase())
  write([next, ...current])
  return next
}

export async function submitDigest(name: string, email: string) {
  const saved = saveSubscriber(name, email)
  if (!formspreeReady()) return { ok: true, local: true }
  try {
    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name: saved.name, email: saved.email }),
    })
    return { ok: response.ok, local: true }
  } catch {
    return { ok: false, local: true }
  }
}

function csvCell(value: string) {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`
  return value
}

export function downloadSubscribersCsv(rows: Subscriber[]) {
  const lines = [
    'Name,Email,Signed up',
    ...rows.map((row) => [row.name, row.email, row.at].map(csvCell).join(',')),
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'peditalk-digest-subscribers.csv'
  link.click()
  URL.revokeObjectURL(url)
}
