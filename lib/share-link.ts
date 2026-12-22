import { useSyncExternalStore } from 'react'
import type { PassData } from '@/lib/pass-types'
import { hasHighRiskFlag } from '@/lib/pass-types'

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
  score: number
  label: string
  shortLabel: string
  hint: string
  bg: string
  pill: string
  soft: string
  border: string
  text: string
  accentHex: string
  softHex: string
  borderHex: string
}

export function getUrgencyMeta(severity?: number | null, redFlags?: string[]): UrgencyMeta {
  const score =
    typeof severity === 'number' && Number.isFinite(severity)
      ? Math.min(10, Math.max(1, Math.round(severity)))
      : 3
  const flagged = hasHighRiskFlag(redFlags)

  if (score >= 8 || flagged) {
    return {
      level: 'High',
      score,
      label: `HIGH URGENCY · ${score}/10`,
      shortLabel: `High · ${score}/10`,
      hint:
        flagged && score < 8
          ? 'High-risk symptom checked — alert check-in or nursing staff immediately. Call 911 for emergencies.'
          : 'High impact / urgent — share immediately at check-in or call clinic triage. Call 911 for emergencies.',
      bg: 'bg-red-600 text-white',
      pill: 'bg-red-600 text-white',
      soft: 'bg-red-50 text-red-950 border-red-500/45',
      border: 'border-red-500',
      text: 'text-red-700',
      accentHex: '#DC2626',
      softHex: '#FEF2F2',
      borderHex: '#DC2626',
    }
  }
  if (score >= 4) {
    return {
      level: 'Moderate',
      score,
      label: `MODERATE URGENCY · ${score}/10`,
      shortLabel: `Moderate · ${score}/10`,
      hint: 'Moderate impact — prioritize early during the visit and mention progression.',
      bg: 'bg-amber-500 text-foreground',
      pill: 'bg-amber-500 text-foreground',
      soft: 'bg-amber-50 text-amber-950 border-amber-500/50',
      border: 'border-amber-500',
      text: 'text-amber-800',
      accentHex: '#D97706',
      softHex: '#FFFBEB',
      borderHex: '#D97706',
    }
  }
  return {
    level: 'Low',
    score,
    label: `LOW URGENCY · ${score}/10`,
    shortLabel: `Low · ${score}/10`,
    hint: 'Low impact — suitable for routine pediatric visit discussion.',
    bg: 'bg-primary text-primary-foreground',
    pill: 'bg-primary text-primary-foreground',
    soft: 'bg-emerald-50 text-emerald-950 border-primary/45',
    border: 'border-primary',
    text: 'text-primary',
    accentHex: '#059669',
    softHex: '#ECFDF5',
    borderHex: '#059669',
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

function clean(value: unknown, max = 140): string {
  if (typeof value !== 'string') return ''
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, max)
}

function cleanArray(value: unknown, maxItems = 12, maxLen = 60): string[] {
  if (!Array.isArray(value)) return []
  return value
    .map((item) => clean(item, maxLen))
    .filter(Boolean)
    .slice(0, maxItems)
}

export function buildShareUrl(data: PassData, origin: string) {
  const compact: Record<string, string | number | string[]> = {
    c: data.category && data.category !== data.concern ? data.category : data.concern,
    du: data.duration,
    q: data.question,
    id: data.passId,
    dt: data.date,
  }
  if (data.patientName) compact.n = data.patientName
  if (data.age) compact.a = data.age
  if (data.relationship) compact.r = data.relationship
  if (data.weight) compact.w = data.weight
  if (data.categories?.length) compact.cs = data.categories.slice(0, 8)
  if (data.customSymptoms?.length) compact.cu = data.customSymptoms.slice(0, 8)
  const desc = data.description || data.note || (data.category && data.category !== data.concern ? data.concern : '')
  if (desc) compact.d = desc.slice(0, 420)
  if (data.course) compact.cr = data.course
  if (data.triggers) compact.tr = data.triggers.slice(0, 140)
  if (data.relievers) compact.rl = data.relievers.slice(0, 140)
  if (typeof data.severity === 'number') compact.s = data.severity
  if (data.redFlags?.length) compact.rf = data.redFlags.slice(0, 9)
  if (data.temperature) compact.tp = data.temperature.slice(0, 24)
  if (data.medsTried) compact.md = data.medsTried.slice(0, 160)
  if (data.allergies) compact.al = data.allergies.slice(0, 140)
  if (data.extraQuestion) compact.q2 = data.extraQuestion.slice(0, 160)
  if (data.visitGoal) compact.g = data.visitGoal.slice(0, 80)
  if (data.time) compact.tm = data.time
  if (data.vitals) compact.vt = data.vitals.slice(0, 240)
  if (data.pinnedQuestions?.length) compact.pq = data.pinnedQuestions.slice(0, 8)

  const encoded = toBase64Url(JSON.stringify(compact))
  return `${origin}/?pass=${encoded}`
}

export type SharedSummary = {
  patientName: string
  age: string
  relationship: string
  weight: string
  category: string
  categories: string[]
  customSymptoms: string[]
  description: string
  duration: string
  course: string
  triggers: string
  relievers: string
  question: string
  extraQuestion: string
  visitGoal: string
  redFlags: string[]
  temperature: string
  medsTried: string
  allergies: string
  vitals: string
  pinnedQuestions: string[]
  id: string
  date: string
  time: string
  severity: number | null
}

export function summaryToPassData(summary: SharedSummary): PassData {
  return {
    patientName: summary.patientName,
    age: summary.age,
    relationship: (summary.relationship as PassData['relationship']) || undefined,
    weight: summary.weight,
    concern: summary.category || summary.categories[0] || summary.customSymptoms[0] || 'Checkup concern',
    categories: summary.categories,
    customSymptoms: summary.customSymptoms,
    description: summary.description,
    duration: summary.duration,
    course: summary.course,
    triggers: summary.triggers,
    relievers: summary.relievers,
    severity: summary.severity ?? 3,
    redFlags: summary.redFlags,
    temperature: summary.temperature,
    medsTried: summary.medsTried,
    allergies: summary.allergies,
    vitals: summary.vitals,
    pinnedQuestions: summary.pinnedQuestions,
    question: summary.question,
    extraQuestion: summary.extraQuestion,
    visitGoal: summary.visitGoal,
    passId: summary.id || 'PT-PASS',
    date: summary.date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    time: summary.time,
  }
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
          const category = clean(obj.c, 80)
          const categories = cleanArray(obj.cs, 8, 50)
          const customSymptoms = cleanArray(obj.cu, 8, 60)
          const summary: SharedSummary = {
            patientName: clean(obj.n, 80),
            age: clean(obj.a, 24),
            relationship: clean(obj.r, 40),
            weight: clean(obj.w, 30),
            category: category || categories[0] || customSymptoms[0] || '',
            categories,
            customSymptoms,
            description: clean(obj.d, 600),
            duration: clean(obj.du, 80),
            course: clean(obj.cr, 60),
            triggers: clean(obj.tr, 180),
            relievers: clean(obj.rl, 180),
            question: clean(obj.q, 240),
            extraQuestion: clean(obj.q2, 200),
            visitGoal: clean(obj.g, 100),
            redFlags: cleanArray(obj.rf, 10, 60),
            temperature: clean(obj.tp, 30),
            medsTried: clean(obj.md, 200),
            allergies: clean(obj.al, 180),
            vitals: clean(obj.vt, 300),
            pinnedQuestions: cleanArray(obj.pq, 8, 160),
            id: clean(obj.id, 16),
            date: clean(obj.dt, 40),
            time: clean(obj.tm, 24),
            severity: Number.isInteger(sevNum) && sevNum >= 1 && sevNum <= 10 ? sevNum : null,
          }
          if (summary.category || summary.description || summary.duration || summary.question || summary.customSymptoms.length) {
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
    weight: '',
    category: topic || symptom,
    categories: topic ? [topic] : symptom ? [symptom] : [],
    customSymptoms: [],
    description: topic && topic !== symptom ? symptom : '',
    duration: clean(params.get('duration')),
    course: '',
    triggers: '',
    relievers: '',
    question: clean(params.get('question'), 240),
    extraQuestion: '',
    visitGoal: '',
    redFlags: [],
    temperature: '',
    medsTried: '',
    allergies: '',
    vitals: '',
    pinnedQuestions: [],
    id: clean(params.get('id'), 16),
    date: clean(params.get('date'), 40),
    time: clean(params.get('time'), 24),
    severity: Number.isInteger(sev) && sev >= 1 && sev <= 10 ? sev : null,
  }
  if (!summary.category && !summary.description && !summary.duration && !summary.question) return null
  return summary
}
