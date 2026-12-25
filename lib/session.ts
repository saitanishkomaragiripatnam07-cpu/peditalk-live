'use client'

import { useSyncExternalStore } from 'react'

export type Role = 'teen' | 'parent' | 'premed'
export type AuthProvider = 'google' | 'email'

export type Profile = {
  name: string
  email: string
  role: Role
  provider: AuthProvider
  /** True only when a real cloud auth session (Supabase) issued this profile. */
  cloud?: boolean
}

const PROFILE_KEY = 'peditalk:profile'
const PENDING_ROLE_KEY = 'peditalk:oauth-role'
const PENDING_STATE_KEY = 'peditalk:oauth-state'
const SESSION_KEY = 'peditalk:supabase-session'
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

/* ------------------------------------------------------------------ */
/* Env-gated real Google OAuth through Supabase Auth (no SDK needed)   */
/* ------------------------------------------------------------------ */

export const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').replace(/\/$/, '')
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''

/** True only when both public Supabase env vars exist. Demo mode never fakes cloud sync. */
export function isCloudAuthConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && SUPABASE_URL.startsWith('https://'))
}

export function startGoogleOAuth(role: Role): string | null {
  if (typeof window === 'undefined') return 'Sign-in needs a browser.'
  if (!isCloudAuthConfigured()) {
    return 'Cloud sign-in is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable 1-tap Google sign-in.'
  }
  try {
    const state = crypto.randomUUID().replace(/-/g, '')
    window.sessionStorage.setItem(PENDING_ROLE_KEY, role)
    window.sessionStorage.setItem(PENDING_STATE_KEY, state)
    const redirectTo = `${window.location.origin}/?auth=callback`
    const params = new URLSearchParams({
      provider: 'google',
      redirect_to: redirectTo,
      scopes: 'email profile',
      state,
      flow_type: 'implicit',
    })
    window.location.assign(`${SUPABASE_URL}/auth/v1/authorize?${params.toString()}`)
    return null
  } catch {
    return 'Could not start Google sign-in in this browser.'
  }
}

export function cancelPendingOAuth() {
  try {
    window.sessionStorage.removeItem(PENDING_ROLE_KEY)
    window.sessionStorage.removeItem(PENDING_STATE_KEY)
  } catch {
    /* ignore */
  }
}

function readPendingRole(): Role {
  try {
    const value = window.sessionStorage.getItem(PENDING_ROLE_KEY) as Role | null
    return value && ROLES.includes(value) ? value : 'teen'
  } catch {
    return 'teen'
  }
}

function nameFromMetadata(meta: Record<string, unknown>, email: string) {
  const full = meta.full_name ?? meta.name
  if (typeof full === 'string' && full.trim()) return full.trim()
  return email.split('@')[0] || 'PediTalk user'
}

/**
 * Completes a Supabase implicit-flow redirect. Returns an error string or null.
 * Call once on mount of the workspace when the URL contains auth params.
 */
export async function completeOAuthCallback(): Promise<string | null> {
  if (typeof window === 'undefined' || !isCloudAuthConfigured()) return null
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  const accessToken = hash.get('access_token')
  const errorDescription = hash.get('error_description') || new URLSearchParams(window.location.search).get('error_description')
  if (errorDescription) {
    cancelPendingOAuth()
    return errorDescription
  }
  if (!accessToken) return null

  try {
    const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${accessToken}` },
    })
    if (!response.ok) return 'Google sign-in could not be verified. Try again.'
    const user = (await response.json()) as { email?: string; user_metadata?: Record<string, unknown> }
    const email = user.email ?? ''
    if (!email) return 'Google did not return an email address.'
    const role = readPendingRole()
    const name = nameFromMetadata(user.user_metadata ?? {}, email)
    mergeLocalDataOnSignIn(email)
    persist({ name, email, role, provider: 'google', cloud: true })
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify({ accessToken, email }))
      window.sessionStorage.removeItem(PENDING_ROLE_KEY)
      window.sessionStorage.removeItem(PENDING_STATE_KEY)
    } catch {
      /* ignore */
    }
    // Strip tokens from the URL so they are not copied or bookmarked.
    window.history.replaceState(null, '', window.location.pathname)
    return null
  } catch {
    return 'Google sign-in could not be verified. Check your connection.'
  }
}

/* ------------------------------------------------------------------ */
/* Safe local merge on first sign-in                                   */
/* ------------------------------------------------------------------ */

function readJson(key: string): unknown {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function asRecord(value: unknown) {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null
}

function asList(value: unknown) {
  return Array.isArray(value) ? value : []
}

/** Union arrays by a stable key. Existing (user-scoped / cloud) records win. */
function mergeById(existing: unknown[], local: unknown[], keyOf: (item: Record<string, unknown>) => string | null) {
  const seen = new Set<string>()
  const merged: unknown[] = []
  for (const item of existing) {
    const record = asRecord(item)
    const key = record ? keyOf(record) : null
    if (key) seen.add(key)
    merged.push(item)
  }
  for (const item of local) {
    const record = asRecord(item)
    if (!record) continue
    const key = keyOf(record)
    if (!key || seen.has(key)) continue
    seen.add(key)
    merged.push(item)
  }
  return merged
}

function stringKey(value: unknown): string | null {
  return typeof value === 'string' ? value.trim().toLowerCase() : null
}

function mergeLocalArray(anonKey: string, userKey: string, limit: number, keyOf: (item: Record<string, unknown>) => string | null, maxLen = 120) {
  const existing = asList(readJson(userKey))
  const local = asList(readJson(anonKey))
  if (local.length === 0) return
  const merged = mergeById(existing, local, keyOf).slice(0, limit)
  window.localStorage.setItem(userKey, JSON.stringify(merged))
  void maxLen
}

/** Merge local saved-passes, family-profiles, visit-notes and pinned-questions without overwriting existing records. */
export function mergeLocalDataOnSignIn(emailInput: string) {
  const email = emailInput.trim().toLowerCase()
  if (!email) return
  mergeLocalArray('peditalk:saved-passes', `peditalk:u:${email}:passes`, 60, (v) =>
    typeof v.passId === 'string' ? v.passId : null,
  )
  mergeLocalArray('peditalk:family-profiles', `peditalk:u:${email}:family-profiles`, 24, (v) =>
    typeof v.id === 'string'
      ? v.id
      : typeof v.name === 'string'
        ? `${v.name.toLowerCase()}|${String(v.age ?? '')}`
        : null,
  )
  mergeLocalArray('peditalk:pinned-questions', `peditalk:u:${email}:pinned`, 40, stringKey)

  // Visit notes are a map keyed by passId: keep existing entries, add missing local ones.
  const existingNotes = asRecord(readJson(`peditalk:u:${email}:visit-notes`)) ?? {}
  const localNotes = asRecord(readJson('peditalk:visit-notes')) ?? {}
  const localKeys = Object.keys(localNotes).filter((key) => !(key in existingNotes))
  if (localKeys.length > 0) {
    const merged: Record<string, unknown> = { ...existingNotes }
    for (const key of localKeys) merged[key] = localNotes[key]
    window.localStorage.setItem(`peditalk:u:${email}:visit-notes`, JSON.stringify(merged))
  }

  // Progress stores: keep the better value, never lower an existing cloud/device score.
  migrateWellness(email)
  migrateQuiz(email)
}

function num(record: Record<string, unknown> | null, key: string) {
  return typeof record?.[key] === 'number' ? (record[key] as number) : 0
}

function str(record: Record<string, unknown> | null, key: string) {
  return typeof record?.[key] === 'string' ? (record[key] as string) : null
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
 * Device-only profile. Runs the safe local merge into the user-scoped keys.
 * It is labelled as device-only in the UI and never claims cloud sync.
 */
export function signIn(input: Profile): string | null {
  const name = input.name.trim().replace(/\s+/g, ' ')
  const email = input.email.trim()
  if (name.length < 2) return 'Add your name.'
  if (!validEmail(email)) return 'Use a real email address.'
  if (!ROLES.includes(input.role)) return 'Choose a role.'
  const emailKey = email.toLowerCase()
  try {
    mergeLocalDataOnSignIn(emailKey)
    persist({ name, email, role: input.role, provider: input.provider, cloud: false })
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
    window.localStorage.removeItem(SESSION_KEY)
  } catch {
    memory = null
  }
  emit()
}
