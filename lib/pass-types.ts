'use client'

import type { Relationship } from '@/components/peditalk/pass-card'

export const COURSE_OPTIONS = [
  { id: 'worse', label: 'Getting worse', hint: 'More intense or frequent' },
  { id: 'same', label: 'Staying the same', hint: 'Steady since it started' },
  { id: 'better', label: 'Slightly improving', hint: 'Easing up slowly' },
  { id: 'onoff', label: 'Comes & goes', hint: 'Fluctuates through the day' },
] as const

export const RED_FLAG_OPTIONS = [
  'Fever (100.4°F+)',
  'Trouble breathing',
  'Can’t keep fluids down',
  'Dizziness / fainting',
  'Severe pain (hard to function)',
  'Spreading rash / swelling',
  'Head hit / sports injury',
  'Missed school or practice',
  'Trouble sleeping / eating',
] as const

export const HIGH_RISK_FLAGS = new Set<string>([
  'Trouble breathing',
  'Can’t keep fluids down',
  'Dizziness / fainting',
  'Head hit / sports injury',
])

export const VISIT_GOALS = [
  'Rule out infection',
  'Pain / symptom relief plan',
  'Check if tests or labs are needed',
  'School / sports clearance note',
  'Medication review',
  'Peace of mind & next steps',
] as const

export const SYMPTOM_PROMPT_CHIPS = [
  'Started suddenly',
  'Worse at night',
  'After sports / activity',
  'After eating',
  'Spread to another area',
  'Started after being around someone sick',
] as const

export type PassData = {
  // Identity
  patientName?: string
  age?: string
  relationship?: Relationship
  weight?: string
  // Symptoms (multi-select + custom)
  concern: string // Primary display label (first category or custom symptom)
  categories?: string[] // All selected visual categories
  customSymptoms?: string[] // User-typed unlisted symptoms
  description?: string // Detailed narrative in patient's own words
  // Timeline & Course
  duration: string
  course?: string // Getting worse / Staying the same / Slightly improving / Comes & goes
  triggers?: string // What seems to trigger or worsen it
  relievers?: string // What helps / makes it better
  // Clinical Context & Safety
  severity?: number // 1-10 urgency / impact
  redFlags?: string[] // Associated screening flags checked
  temperature?: string // e.g., 101.4°F
  medsTried?: string // Home remedies / medications given
  allergies?: string // Known allergies
  conditions?: string // Chronic conditions (from family profile)
  // Profile ownership & relationship (persisted with handoff payloads)
  profileId?: string
  subjectRole?: 'child' | 'teen' | 'self'
  dob?: string
  submittedBy?: string
  consentNote?: string
  activeMeds?: string
  pharmacy?: string
  pediatrician?: string
  // Imported context
  vitals?: string // Imported vitals / hydration reading summary
  pinnedQuestions?: string[] // Questions pinned from the Playbook
  // Visit Priorities
  question: string // Primary priority question for doctor
  extraQuestion?: string // Optional second question
  visitGoal?: string // What they hope to leave with
  triageChoice?: '911' | 'nurse' | 'routine' // Red-Flag vs. Wait self-check before finalizing
  // Metadata
  passId: string
  date: string
  time?: string
  // Legacy compatibility fields
  category?: string
  note?: string
}

export function makePassId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(4))
  return 'PT-' + Array.from(bytes, (b) => chars[b % chars.length]).join('')
}

export function getAllConcerns(data: Pick<PassData, 'concern' | 'categories' | 'customSymptoms' | 'category'>): string[] {
  const list: string[] = []
  const push = (item?: string) => {
    const clean = item?.trim()
    if (clean && !list.some((existing) => existing.toLowerCase() === clean.toLowerCase())) {
      list.push(clean)
    }
  }
  if (data.categories?.length) data.categories.forEach(push)
  if (data.category) push(data.category)
  if (list.length === 0 && data.concern) push(data.concern)
  if (data.customSymptoms?.length) data.customSymptoms.forEach(push)
  return list
}

export function hasHighRiskFlag(flags?: string[]): boolean {
  if (!flags?.length) return false
  return flags.some((flag) => HIGH_RISK_FLAGS.has(flag))
}
