'use client'

import { useSyncExternalStore } from 'react'

export type Role = 'teen' | 'parent' | 'premed'
export type AuthProvider = 'google' | 'email'

export type Profile = {
  name: string
  email: string
  role: Role
  provider: AuthProvider
}

const PROFILE_KEY = 'peditalk:profile'
const ROLES: Role[] = ['teen', 'parent', 'premed']
const listeners = new Set<() => void>()
let memory: Profile | null | undefined
let listening = false

function isProfile(value: unknown): value is Profile {
  if (!value || typeof value !== 'object') return false
  const v = value as Record<string, unknown>
  return (
    typeof v.name === 'string' &&
    typeof v.email === 'string' &&
    (v.provider === 'google' || v.provider === 'email') &&
    ROLES.includes(v.role as Role)
  )
}

function emit() {
  listeners.forEach((listener) => listener())
}

function ensureStorageListener() {
  if (listening || typeof window === 'undefined') return
  listening = true
  window.addEventListener('storage', (event) => {
    if (event.key === PROFILE_KEY) {
      memory = undefined
      emit()
    }
  })
}

export function getProfile(): Profile | null {
  if (typeof window === 'undefined') return null
  if (memory !== undefined) return memory
  try {
    const parsed = JSON.parse(window.localStorage.getItem(PROFILE_KEY) ?? 'null')
    memory = isProfile(parsed) ? parsed : null
  } catch {
    memory = null
  }
  return memory
}

export function subscribeProfile(listener: () => void) {
  ensureStorageListener()
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useProfile() {
  return useSyncExternalStore(subscribeProfile, getProfile, () => null)
}

export function scopedKey(anonKey: string, suffix: string) {
  const email = getProfile()?.email
  if (!email) return anonKey
  return `peditalk:u:${email.trim().toLowerCase()}:${suffix}`
}

export function roleLabel(role: Role) {
  if (role === 'parent') return 'Parent'
  if (role === 'premed') return 'Pre-Med Student'
  return 'Teen'
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).slice(0, 2)
  const letters = parts.map((part) => part[0]?.toUpperCase() ?? '').join('')
  return letters || 'PT'
}

function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function readJson(key: string): unknown {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function asRecord(value: unknown) {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null
}

function num(record: Record<string, unknown> | null, key: string) {
  return typeof record?.[key] === 'number' ? (record[key] as number) : 0
}

function str(record: Record<string, unknown> | null, key: string) {
  return typeof record?.[key] === 'string' ? (record[key] as string) : null
}

function migratePasses(email: string) {
  const dest = `peditalk:u:${email}:passes`
  const list = [...asList(readJson(dest)), ...asList(readJson('peditalk:saved-passes'))]
  const seen = new Set<string>()
  const merged: unknown[] = []
  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const id = (item as { passId?: unknown }).passId
    if (typeof id !== 'string' || seen.has(id)) continue
    seen.add(id)
    merged.push(item)
  }
  window.localStorage.setItem(dest, JSON.stringify(merged.slice(0, 30)))
}

function asList(value: unknown) {
  return Array.isArray(value) ? value : []
}

function migrateWellness(email: string) {
  const dest = `peditalk:u:${email}:wellness`
  const saved = asRecord(readJson(dest))
  const anon = asRecord(readJson('peditalk:wellness'))
  if (!saved && !anon) return
  const savedLog = str(saved, 'lastLog')
  const anonLog = str(anon, 'lastLog')
  const preferSaved = !anonLog || (!!savedLog && savedLog >= anonLog)
  const base = preferSaved ? saved : anon
  let water = num(base, 'water')
  let sleep = num(base, 'sleep')
  if (saved && anon && str(saved, 'day') && str(saved, 'day') === str(anon, 'day')) {
    water = Math.max(num(saved, 'water'), num(anon, 'water'))
    sleep = Math.max(num(saved, 'sleep'), num(anon, 'sleep'))
  }
  window.localStorage.setItem(
    dest,
    JSON.stringify({
      streak: Math.max(num(saved, 'streak'), num(anon, 'streak')),
      lastLog: str(base, 'lastLog'),
      day: str(base, 'day'),
      water,
      sleep,
    }),
  )
}

function migrateQuiz(email: string) {
  const dest = `peditalk:u:${email}:quiz`
  const saved = asRecord(readJson(dest))
  const anon = asRecord(readJson('peditalk:quiz'))
  if (!saved && !anon) return
  const winner = num(saved, 'xp') >= num(anon, 'xp') ? saved : anon
  window.localStorage.setItem(
    dest,
    JSON.stringify({
      xp: Math.max(num(saved, 'xp'), num(anon, 'xp')),
      liveStreak: num(winner, 'liveStreak'),
      bestStreak: Math.max(num(saved, 'bestStreak'), num(anon, 'bestStreak')),
      answered: Math.max(num(saved, 'answered'), num(anon, 'answered')),
    }),
  )
}

function copyKey(from: string, to: string) {
  const value = window.localStorage.getItem(from)
  if (value) window.localStorage.setItem(to, value)
}

function persist(next: Profile) {
  memory = next
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(next))
  emit()
}

/**
 * Stores a local profile. Swap the body of `continueWithGoogle` for Firebase
 * `signInWithPopup` or Supabase `signInWithOAuth`, then pass that user here.
 */
export function signIn(input: Profile): string | null {
  const name = input.name.trim().replace(/\s+/g, ' ')
  const email = input.email.trim()
  if (name.length < 2) return 'Add your name.'
  if (!validEmail(email)) return 'Use a real email address.'
  if (!ROLES.includes(input.role)) return 'Choose a role.'
  const emailKey = email.toLowerCase()
  try {
    migratePasses(emailKey)
    migrateWellness(emailKey)
    migrateQuiz(emailKey)
    persist({ name, email, role: input.role, provider: input.provider })
  } catch {
    return 'This browser blocked saving. Check storage settings.'
  }
  return null
}

export function continueWithGoogle(input: { name: string; email: string; role: Role }) {
  return signIn({ ...input, provider: 'google' })
}

export function continueWithEmail(input: { name: string; email: string; role: Role }) {
  return signIn({ ...input, provider: 'email' })
}

export function signOut() {
  const email = getProfile()?.email.trim().toLowerCase()
  try {
    if (email) {
      copyKey(`peditalk:u:${email}:passes`, 'peditalk:saved-passes')
      copyKey(`peditalk:u:${email}:wellness`, 'peditalk:wellness')
      copyKey(`peditalk:u:${email}:quiz`, 'peditalk:quiz')
    }
    memory = null
    window.localStorage.removeItem(PROFILE_KEY)
  } catch {
    memory = null
  }
  emit()
}
