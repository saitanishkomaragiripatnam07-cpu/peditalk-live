import type { PassData } from './pass-types'
import { getAllConcerns, hasHighRiskFlag } from './pass-types'
import { ageBands, guideTopics, type AgeBand } from './peditalk-data'
import { getUrgencyMeta } from './share-link'

export type WeightContext = {
  kg: number | null
  lbs: number | null
  assumedUnit?: 'lb' | 'kg'
}

/** Parse a free-text weight like "118 lbs", "25 kg", "55lb". */
export function parseWeight(input?: string): WeightContext {
  if (!input) return { kg: null, lbs: null }
  const match = input.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/)
  if (!match) return { kg: null, lbs: null }
  const value = Number(match[1])
  if (!Number.isFinite(value) || value <= 0) return { kg: null, lbs: null }
  const text = input.toLowerCase()
  if (/kg|kilo/.test(text)) {
    return { kg: round(value, 1), lbs: round(value * 2.20462, 1) }
  }
  if (/lb|pound/.test(text)) {
    return { kg: round(value / 2.20462, 1), lbs: round(value, 1) }
  }
  // No unit given: small numbers are more likely kg, larger ones lbs.
  if (value <= 60) {
    return { kg: round(value, 1), lbs: round(value * 2.20462, 1), assumedUnit: 'kg' }
  }
  return { kg: round(value / 2.20462, 1), lbs: round(value, 1), assumedUnit: 'lb' }
}

function round(value: number, digits = 0) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function niceMg(value: number) {
  if (value < 50) return Math.round(value / 5) * 5
  if (value < 200) return Math.round(value / 10) * 10
  return Math.round(value / 25) * 25
}

function mL(mg: number, concMgPer5: number) {
  return round((mg / concMgPer5) * 5, 1)
}

export type DosingReference = {
  drug: string
  generic: string
  doseRange: string
  volumeRange?: string
  frequency: string
  maxDaily: string
  cautions: string[]
}

/** Weight-based OTC reference. Educational only — always confirm with the clinician or pharmacist. */
export function getDosingReferences(weightInput?: string): {
  weight: WeightContext
  references: DosingReference[]
} {
  const weight = parseWeight(weightInput)
  if (!weight.kg) return { weight, references: [] }
  const kg = weight.kg

  const apapLow = niceMg(10 * kg)
  const apapHigh = niceMg(15 * kg)
  const apapMaxDailyMg = Math.min(4000, niceMg(75 * kg))

  const ibuLow = niceMg(5 * kg)
  const ibuHigh = niceMg(10 * kg)
  const ibuMaxDailyMg = Math.min(4000, niceMg(40 * kg))

  return {
    weight,
    references: [
      {
        drug: 'Acetaminophen (Tylenol)',
        generic: 'Acetaminophen',
        doseRange: `${apapLow}–${apapHigh} mg per dose`,
        volumeRange: `${mL(apapLow, 160)}–${mL(apapHigh, 160)} mL of 160 mg/5 mL`,
        frequency: 'Every 4–6 hours as needed · no more than 5 doses in 24 hours',
        maxDaily: `Max ${apapMaxDailyMg} mg/day (75 mg/kg/day, under 4000 mg)`,
        cautions: [
          'Check combo cold medicines so you do not double the ingredient.',
          'In a baby under 3 months, get clinician guidance first.',
        ],
      },
      {
        drug: 'Ibuprofen (Advil / Motrin)',
        generic: 'Ibuprofen',
        doseRange: `${ibuLow}–${ibuHigh} mg per dose`,
        volumeRange: `${mL(ibuLow, 100)}–${mL(ibuHigh, 100)} mL of 100 mg/5 mL`,
        frequency: 'Every 6–8 hours as needed · no more than 4 doses in 24 hours',
        maxDaily: `Max ${ibuMaxDailyMg} mg/day (40 mg/kg/day, under 4000 mg)`,
        cautions: [
          'Only for babies 6 months and older.',
          'Avoid if dehydrated, vomiting, or has kidney or bleeding problems.',
        ],
      },
    ],
  }
}

export type TriageLevel = 'emergency' | 'urgent' | 'soon' | 'routine'

export type TriageResult = {
  level: TriageLevel
  label: string
  advice: string
  reasons: string[]
  suggestedFlags: string[]
}

const EMERGENCY_PATTERNS = [
  /can'?t breathe|cannot breathe|struggling to breathe|gasping/,
  /blue lips|turning blue|gray lips/,
  /seizure|convulsion/,
  /passed out|fainted|unconscious/,
  /suicid|kill myself|self[- ]?harm|hurt myself/,
  /swallowed (a )?(battery|magnet|poison)/,
  /worst[- ]ever headache/,
  /stiff neck with fever/,
]

const BEARING_PATTERNS = [/can'?t (put )?weight|unable to walk|cannot walk|will not bear weight/]

/** Red-flag triage rules from symptoms, duration, pattern, temperature, and checked flags. */
export function evaluateTriage(input: {
  symptomIds: string[]
  customSymptoms?: string[]
  description?: string
  concernLabels?: string[]
  durationId?: string
  course?: string
  redFlags?: string[]
  temperature?: string
  age?: string
}): TriageResult {
  const text = `${input.description ?? ''} ${(input.customSymptoms ?? []).join(' ')} ${(input.concernLabels ?? []).join(' ')}`.toLowerCase()
  const flags = input.redFlags ?? []
  const reasons: string[] = []
  const suggestedFlags = new Set<string>()
  const ids = new Set(input.symptomIds)
  const tempF = parseTemperatureF(input.temperature)
  const ageMonths = parseAgeMonths(input.age)
  const worse = input.course === 'Getting worse'
  const longDuration = input.durationId === 'weeks' || input.durationId === 'week'
  const onOff = input.durationId === 'onoff'

  let emergency = false
  let urgent = false
  let soon = false

  if (EMERGENCY_PATTERNS.some((p) => p.test(text))) {
    emergency = true
    reasons.push('Description includes an emergency warning sign (breathing, seizure, fainting, self-harm, or poison).')
  }
  if (hasHighRiskFlag(flags)) {
    urgent = true
    const high = flags.filter((f) =>
      ['Trouble breathing', 'Can’t keep fluids down', 'Dizziness / fainting', 'Head hit / sports injury'].includes(f),
    )
    reasons.push(`High-priority safety flag checked: ${high.join(', ')}.`)
  }
  if (flags.includes('Severe pain (hard to function)')) {
    urgent = true
    reasons.push('Severe pain that blocks normal function needs early evaluation.')
  }
  if (flags.includes('Spreading rash / swelling')) {
    urgent = true
    reasons.push('Spreading rash or swelling needs a same-day look.')
  }
  if (flags.includes('Fever (100.4°F+)') || (tempF !== null && tempF >= 100.4)) suggestedFlags.add('Fever (100.4°F+)')

  if (tempF !== null && tempF >= 104) {
    urgent = true
    reasons.push('Temperature is 104°F (40°C) or higher.')
  }
  if (tempF !== null && tempF >= 100.4 && ageMonths !== null && ageMonths < 3) {
    emergency = true
    reasons.push('Fever in a baby under 3 months is a same-day urgent rule-out (ER if unwell).')
  }

  if (ids.has('fever') && /throat|swallow|tonsil|strep/.test(text) && longDuration) {
    soon = true
    reasons.push('Sore throat with fever lasting several days: ask about a strep swab.')
  }
  if (ids.has('fever') && /cannot keep fluids|can'?t keep fluids|vomit/.test(text)) {
    suggestedFlags.add('Can’t keep fluids down')
    urgent = true
    reasons.push('Vomiting with fever raises dehydration risk — mark “Can’t keep fluids down” if true.')
  }
  if (ids.has('head') && /hit|fell|fall|concussion|sports/.test(text)) {
    suggestedFlags.add('Head hit / sports injury')
    urgent = true
    reasons.push('Headache after a hit to the head needs same-day evaluation.')
  }
  if (ids.has('head') && worse && longDuration) {
    soon = true
    reasons.push('Headaches that are getting worse over weeks deserve a scheduled visit.')
  }
  if (/stiff neck|drooling|can'?t swallow|trouble swallowing/.test(text)) {
    urgent = true
    reasons.push('Trouble swallowing or a stiff neck needs urgent assessment.')
  }
  if (BEARING_PATTERNS.some((p) => p.test(text))) {
    urgent = true
    reasons.push('Inability to bear weight after an injury needs a same-day exam or X-ray.')
  }
  if (ids.has('lungs') && (onOff || longDuration || /wheeze|asthma/.test(text))) {
    soon = true
    reasons.push('Cough or wheeze that persists or comes and goes: ask about asthma or allergy testing.')
  }
  if (ids.has('stomach') && /blood in (vomit|stool)|severe belly|stiff stomach/.test(text)) {
    emergency = true
    reasons.push('Blood in vomit/stool or a rigid belly is an emergency sign.')
  }
  if (ids.has('sleep') && /heavy period|pale|dizzy|faint/.test(text)) {
    suggestedFlags.add('Dizziness / fainting')
    soon = true
    reasons.push('Fatigue with heavy periods or dizziness: ask about iron studies.')
  }
  if (ids.has('sleep') && longDuration && worse) {
    soon = true
    reasons.push('Tiredness that is getting worse over weeks should be reviewed.')
  }
  if (ids.has('stress') && /not eating|not sleeping|unsafe|panic/.test(text)) {
    urgent = true
    reasons.push('Mood or stress symptoms affecting eating, sleep, or safety need prompt support.')
  }
  if (ids.has('sports') && (worse || /pop|deform|numb|tingl/.test(text))) {
    if (/deform|numb|tingl|pop/.test(text)) urgent = true
    else soon = true
    reasons.push('Sports injury with a pop, numbness, deformity, or worsening pain needs evaluation.')
  }
  if (ids.has('skin') && /spread|hives|swelling/.test(text)) {
    suggestedFlags.add('Spreading rash / swelling')
    soon = true
    reasons.push('Spreading rash or swelling should be checked soon.')
  }
  if (ids.has('vaccines')) {
    reasons.push('Vaccine or growth question — good for a routine visit; bring the immunization record.')
  }

  if (worse && longDuration && !urgent && !emergency) {
    soon = true
    reasons.push('Symptoms lasting a week or more and getting worse should be seen soon.')
  }

  if (emergency) {
    return {
      level: 'emergency',
      label: 'Emergency signs — call 911 or go to the ER now',
      advice: 'Do not wait for an appointment. Call 911 or go to the nearest emergency department.',
      reasons: reasons.slice(0, 4),
      suggestedFlags: [...suggestedFlags],
    }
  }
  if (urgent) {
    return {
      level: 'urgent',
      label: 'Urgent — same-day call or visit',
      advice: 'Call the clinic now or seek same-day care. Go to the ER if breathing or alertness changes.',
      reasons: reasons.slice(0, 4),
      suggestedFlags: [...suggestedFlags],
    }
  }
  if (soon) {
    return {
      level: 'soon',
      label: 'See the pediatrician soon',
      advice: 'Book a visit in the next few days, or sooner if new red flags appear.',
      reasons: reasons.slice(0, 4),
      suggestedFlags: [...suggestedFlags],
    }
  }
  return {
    level: 'routine',
    label: 'Routine visit discussion',
    advice: 'Good to discuss at the next scheduled visit. Watch for new red flags.',
    reasons: reasons.length ? reasons.slice(0, 3) : ['No urgent red flags detected from the information entered.'],
    suggestedFlags: [...suggestedFlags],
  }
}

export function parseTemperatureF(input?: string): number | null {
  if (!input) return null
  const match = input.match(/(-?\d+(?:\.\d+)?)/)
  if (!match) return null
  const value = Number(match[1])
  if (!Number.isFinite(value)) return null
  if (/c\b|°\s*c|cel/.test(input.toLowerCase())) return round((value * 9) / 5 + 32, 1)
  return value
}

export function toCelsius(f: number) {
  return round(((f - 32) * 5) / 9, 1)
}

export function toFahrenheit(c: number) {
  return round((c * 9) / 5 + 32, 1)
}

export function parseAgeMonths(age?: string): number | null {
  if (!age) return null
  const text = age.toLowerCase()
  const num = Number(text.match(/(\d+(?:\.\d+)?)/)?.[1])
  if (!Number.isFinite(num)) return null
  if (/mo|month/.test(text)) return num
  if (/wk|week/.test(text)) return round(num / 4.35, 1)
  if (/day/.test(text)) return round(num / 30, 1)
  return num * 12
}

export function ageBandForAge(age?: string): AgeBand | null {
  const months = parseAgeMonths(age)
  if (months === null) return null
  if (months < 12) return ageBands[0]
  if (months < 156) return ageBands[1]
  return ageBands[2]
}

export function guideTopicForConcernId(id?: string) {
  return guideTopics.find((topic) => topic.concernId === id) ?? null
}

export type Sbar = {
  situation: string
  background: string
  assessment: string
  request: string
  full: string
}

/** Doctor-ready 30-second SBAR script. */
export function buildSbar(data: PassData): Sbar {
  const urgency = getUrgencyMeta(data.severity, data.redFlags)
  const concerns = getAllConcerns(data)
  const who = [data.patientName || 'Patient', data.age ? `age ${data.age}` : null, data.weight || null]
    .filter(Boolean)
    .join(', ')
  const situationParts = [
    `${who}${data.relationship ? ` (${data.relationship})` : ''}`,
    concerns.length ? `here for ${concerns.join(', ')}` : 'here for a checkup concern',
    `for ${data.duration}`,
    data.course ? `(${data.course.toLowerCase()})` : null,
    `— ${urgency.level.toLowerCase()} urgency (${urgency.score}/10).`,
  ].filter(Boolean)

  const backgroundParts = [
    data.description ? `Reports: ${data.description}` : null,
    data.triggers ? `Worse with ${data.triggers}.` : null,
    data.relievers ? `Helped by ${data.relievers}.` : null,
    data.temperature ? `Temp ${data.temperature}.` : null,
    data.medsTried ? `Tried ${data.medsTried}.` : null,
    data.allergies ? `Allergies: ${data.allergies}.` : null,
    data.conditions ? `Chronic conditions: ${data.conditions}.` : null,
    data.vitals ? `Vitals: ${data.vitals}.` : null,
  ].filter(Boolean)

  const assessmentParts = [
    `Patient-reported ${concerns.join(', ') || 'concern'} lasting ${data.duration}${data.course ? `, ${data.course.toLowerCase()}` : ''}.`,
    data.redFlags?.length ? `Safety flags checked: ${data.redFlags.join(', ')}.` : 'No associated safety flags checked.',
    data.visitGoal ? `Visit goal: ${data.visitGoal}.` : null,
    'No diagnosis made — this is an educational summary.',
  ].filter(Boolean)

  const requestParts = [
    `1) ${data.question}`,
    data.extraQuestion ? `2) ${data.extraQuestion}` : null,
    ...(data.pinnedQuestions ?? []).map((q, i) => `${i + (data.extraQuestion ? 3 : 2)}) ${q}`),
    data.visitGoal ? `Goal: ${data.visitGoal}.` : null,
  ].filter(Boolean)

  const situation = situationParts.join(' ')
  const background = backgroundParts.join(' ') || 'No additional history entered.'
  const assessment = assessmentParts.join(' ')
  const request = requestParts.join(' ')

  return {
    situation,
    background,
    assessment,
    request,
    full: [
      `SBAR — ${data.patientName || 'Patient'} · ${data.passId}`,
      `S (Situation): ${situation}`,
      `B (Background): ${background}`,
      `A (Assessment): ${assessment}`,
      `R (Request): ${request}`,
    ].join('\n'),
  }
}

/** Concise text for pasting into MyChart / patient portal messages. */
export function buildPortalMessage(data: PassData): string {
  const sbar = buildSbar(data)
  return [
    `Patient: ${data.patientName || 'Patient'}${data.age ? `, age ${data.age}` : ''}${data.weight ? `, ${data.weight}` : ''}`,
    '',
    sbar.full,
    '',
    data.allergies ? `Allergies: ${data.allergies}` : 'Allergies: none reported',
    `Submitted: ${[data.date, data.time].filter(Boolean).join(' · ')}`,
    'Educational summary only — not medical advice. In an emergency, call 911.',
  ].join('\n')
}
