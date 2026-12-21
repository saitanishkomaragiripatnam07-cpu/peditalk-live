import { useSyncExternalStore } from 'react'
import type { PassData } from '@/components/peditalk/pass-card'

const noopSubscribe = () => () => {}

export function useOrigin() {
  return useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => '',
  )
}

export type UrgencyMeta = {
  level: 'Low' | 'Moderate' | 'High'
  label: string
  hint: string
  bg: string
  pill: string
  soft: string
  border: string
  text: string
  accentHex: string
}

export function getUrgencyMeta(severity?: number | null): UrgencyMeta {
  const value = typeof severity === 'number' && Number.isFinite(severity) ? Math.min(10, Math.max(1, Math.round(severity))) : 3
  if (value >= 8) {
    return {
      level: 'High',
      label: `High · ${value}/10`,
      hint: 'High impact — mention promptly at check-in',
      bg: 'bg-red-600 text-white',
      pill: 'bg-red-600 text-white',
      soft: 'bg-red-500/12 text-red-900 border-red-500/30',
      border: 'border-red-500/40',
      text: 'text-red-700',
      accentHex: '#DC2626',
    }
  }
  if (value >= 4) {
    return {
      level: 'Moderate',
      label: `Moderate · ${value}/10`,
      hint: 'Moderate impact — worth prioritizing early',
      bg: 'bg-amber-500 text-foreground',
      pill: 'bg-amber-500 text-foreground',
      soft: 'bg-amber-500/15 text-amber-950 border-amber-500/35',
      border: 'border-amber-500/40',
      text: 'text-amber-800',
      accentHex: '#D97706',
    }
  }
  return {
    level: 'Low',
    label: `Low · ${value}/10`,
    hint: 'Low impact — routine visit discussion',
    bg: 'bg-primary text-primary-foreground',
    pill: 'bg-primary text-primary-foreground',
    soft: 'bg-primary/12 text-emerald-950 border-primary/30',
    border: 'border-primary/35',
    text: 'text-primary',
    accentHex: '#059669',
  }
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(input: string): string | null {
  try {
    const padded = input.replace(/-/g, '+').replace(/_/g, '/')
    const padLen = (4 - (padded.length % 4)) % 4
    const binary = atob(padded + '='.repeat(padLen))
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }
    return new TextDecoder().decode(bytes)
  } catch {
    return null
  }
}

const MAX_SHORT = 120
const MAX_LONG = 600

function clean(value: unknown, max = MAX_SHORT): string {
  if (typeof value !== 'string') return ''
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, max)
}

export function buildShareUrl(data: PassData, origin: string) {
  const compact: Record<string, string | number> = {
    c: data.category && data.category !== data.concern ? data.category : data.concern,
    du: data.duration,
    q: data.question,
    id: data.passId,
    dt: data.date,
  }
  if (data.patientName) compact.n = data.patientName
  if (data.age) compact.a = data.age
  if (data.relationship) compact.r = data.relationship
  const desc = data.description || data.note || (data.category && data.category !== data.concern ? data.concern : '')
  if (desc) compact.d = desc
  if (typeof data.severity === 'number') compact.s = data.severity
  if (data.time) compact.tm = data.time

  const encoded = toBase64Url(JSON.stringify(compact))
  return `${origin}/?pass=${encoded}`
}

export type SharedSummary = {
  patientName: string
  age: string
  relationship: string
  category: string
  description: string
  duration: string
  question: string
  id: string
  date: string
  time: string
  severity: number | null
}

export function parseSharedSummary(params: URLSearchParams): SharedSummary | null {
  const rawPass = params.get('pass')
  if (rawPass) {
    const decoded = fromBase64Url(rawPass)
    if (decoded) {
      try {
        const obj = JSON.parse(decoded) as Record<string, unknown>
        if (obj && typeof obj === 'object') {
          const sevNum = typeof obj.s === 'number' ? obj.s : Number(obj.s)
          const summary: SharedSummary = {
            patientName: clean(obj.n, 80),
            age: clean(obj.a, 24),
            relationship: clean(obj.r, 40),
            category: clean(obj.c, 80),
            description: clean(obj.d, MAX_LONG),
            duration: clean(obj.du, 80),
            question: clean(obj.q, 240),
            id: clean(obj.id, 16),
            date: clean(obj.dt, 40),
            time: clean(obj.tm, 24),
            severity: Number.isInteger(sevNum) && sevNum >= 1 && sevNum <= 10 ? sevNum : null,
          }
          if (summary.category || summary.description || summary.duration || summary.question) {
            return summary
          }
        }
      } catch {
        /* fall through to legacy query parsing */
      }
    }
  }

  // Legacy ?family=1 fallback
  if (params.get('family') !== '1') return null
  const sev = Number(params.get('sev'))
  const symptom = clean(params.get('symptom'))
  const topic = clean(params.get('topic'))
  const summary: SharedSummary = {
    patientName: clean(params.get('name'), 80),
    age: clean(params.get('age'), 24),
    relationship: clean(params.get('rel'), 40),
    category: topic || symptom,
    description: topic && topic !== symptom ? symptom : '',
    duration: clean(params.get('duration')),
    question: clean(params.get('question'), 240),
    id: clean(params.get('id'), 16),
    date: clean(params.get('date'), 40),
    time: clean(params.get('time'), 24),
    severity: Number.isInteger(sev) && sev >= 1 && sev <= 10 ? sev : null,
  }
  if (!summary.category && !summary.description && !summary.duration && !summary.question) return null
  return summary
}
