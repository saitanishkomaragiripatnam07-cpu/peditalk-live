import type { PassData } from './pass-types'

/** Demo pass used by the hero wallet card and the "Try sample (Maya Patel)" toggle. */
export const SAMPLE_PASS: PassData = {
  patientName: 'Maya Patel',
  age: '16',
  weight: '118 lbs',
  relationship: 'Self / Teen',
  concern: 'Sleep & Fatigue',
  categories: ['Sleep & Fatigue', 'Headaches & Pain'],
  customSymptoms: ['Lightheaded standing up'],
  description: 'Exhausted after 9 hrs of sleep with afternoon headaches and dizziness before first period.',
  duration: 'A few weeks+',
  course: 'Getting worse',
  triggers: 'Standing up fast, long school days',
  relievers: 'Water & lying down',
  severity: 6,
  redFlags: ['Dizziness / fainting', 'Missed school or practice'],
  temperature: '98.6°F',
  medsTried: 'Ibuprofen 200mg once',
  allergies: 'Penicillin',
  conditions: 'None',
  visitGoal: 'Check if tests or labs are needed',
  question: 'Is it worth checking my iron stores?',
  extraQuestion: 'When should I call if I feel faint?',
  passId: 'PT-7K2M',
  date: 'Today',
  time: '8:15 AM',
}

export function makeSamplePass(): PassData {
  const now = new Date()
  return {
    ...SAMPLE_PASS,
    categories: SAMPLE_PASS.categories ? [...SAMPLE_PASS.categories] : undefined,
    customSymptoms: SAMPLE_PASS.customSymptoms ? [...SAMPLE_PASS.customSymptoms] : undefined,
    redFlags: SAMPLE_PASS.redFlags ? [...SAMPLE_PASS.redFlags] : undefined,
    passId: 'PT-SAMPLE',
    date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    time: now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
  }
}
