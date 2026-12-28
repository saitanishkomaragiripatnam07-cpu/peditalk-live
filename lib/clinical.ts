import type { PassData } from './pass-types'
import { getAllConcerns, hasHighRiskFlag } from './pass-types'
import { ageBands, concerns, guideTopics, type AgeBand } from './peditalk-data'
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

export type RedFlagCategory = 'Airway' | 'Breathing' | 'Perfusion' | 'Neuro'

export type RedFlagTrigger = {
  category: RedFlagCategory
  label: string
  detail: string
  source: 'flag' | 'symptom' | 'vital' | 'age'
}

export type RedFlagEngineResult = TriageResult & {
  triggers: RedFlagTrigger[]
  escalated: boolean
}

function parseSpo2(vitals?: string): number | null {
  if (!vitals) return null
  const match = vitals.match(/spo2\s*[:=]?\s*(\d{2,3})/i) ?? vitals.match(/sat(?:uration)?\s*[:=]?\s*(\d{2,3})/i)
  if (!match) return null
  const value = Number(match[1])
  return Number.isFinite(value) && value > 0 && value <= 100 ? value : null
}

/**
 * Airway / Breathing / Perfusion / Neuro red-flag engine.
 * Returns the base triage result plus exact trigger reasons and auto-escalation.
 */
export function evaluateRedFlagEngine(data: PassData): RedFlagEngineResult {
  const labels = getAllConcerns(data)
  const symptomIds = concerns
    .filter((item) => labels.some((label) => label.toLowerCase() === item.label.toLowerCase()))
    .map((item) => item.id)
  const durationMap: Record<string, string> = {
    'A day or two': 'days',
    'About a week': 'week',
    'A few weeks+': 'weeks',
    'Comes and goes': 'onoff',
  }
  const base = evaluateTriage({
    symptomIds,
    customSymptoms: data.customSymptoms,
    concernLabels: labels,
    description: data.description,
    durationId: durationMap[data.duration] ?? '',
    course: data.course,
    redFlags: data.redFlags,
    temperature: data.temperature,
    age: data.age,
  })

  const text = `${data.description ?? ''} ${(data.customSymptoms ?? []).join(' ')} ${labels.join(' ')}`.toLowerCase()
  const flags = data.redFlags ?? []
  const triggers: RedFlagTrigger[] = []
  const add = (trigger: RedFlagTrigger) => {
    if (!triggers.some((item) => item.label === trigger.label && item.category === trigger.category)) {
      triggers.push(trigger)
    }
  }

  // Airway
  if (flags.includes('Trouble breathing') && /stridor|drool|cannot swallow|can'?t swallow|throat clos|tongue swell/.test(text)) {
    add({
      category: 'Airway',
      label: 'Airway compromise signs',
      detail: 'Trouble breathing with stridor, drooling, trouble swallowing, or tongue/throat swelling.',
      source: 'flag',
    })
  }
  if (/stridor|drooling|can'?t swallow|trouble swallowing|throat clos|tongue swell/.test(text)) {
    add({
      category: 'Airway',
      label: 'Airway warning sign',
      detail: 'Stridor, drooling, trouble swallowing, or throat/tongue swelling in the description.',
      source: 'symptom',
    })
  }

  // Breathing
  if (flags.includes('Trouble breathing')) {
    add({
      category: 'Breathing',
      label: 'Trouble breathing flag',
      detail: 'The family marked “Trouble breathing” in the safety screen.',
      source: 'flag',
    })
  }
  if (/can'?t breathe|cannot breathe|struggling to breathe|gasping|wheez|retraction|blue lips|gray lips|grunting|nasal flaring/.test(text)) {
    add({
      category: 'Breathing',
      label: 'Breathing difficulty described',
      detail: 'Description or custom symptom includes wheezing, retractions, gasping, grunting, or blue/gray lips.',
      source: 'symptom',
    })
  }
  const spo2 = parseSpo2(data.vitals)
  if (spo2 !== null && spo2 < 92) {
    add({
      category: 'Breathing',
      label: `Low oxygen saturation (${spo2}%)`,
      detail: 'SpO2 below 92% was recorded in the vitals strip.',
      source: 'vital',
    })
  }

  // Perfusion / circulation
  if (flags.includes('Dizziness / fainting') || /passed out|fainted|unconscious|pale|mottled|capillary refill|blood in vomit|blood in stool|rigid belly/.test(text)) {
    add({
      category: 'Perfusion',
      label: flags.includes('Dizziness / fainting') ? 'Fainting or dizziness flag' : 'Perfusion warning sign',
      detail: flags.includes('Dizziness / fainting')
        ? 'The family marked “Dizziness / fainting” in the safety screen.'
        : 'Description includes fainting, pallor, poor perfusion, bleeding, or a rigid belly.',
      source: flags.includes('Dizziness / fainting') ? 'flag' : 'symptom',
    })
  }
  if (flags.includes('Can’t keep fluids down')) {
    add({
      category: 'Perfusion',
      label: 'Dehydration risk flag',
      detail: 'The family marked “Can’t keep fluids down” — dehydration can reduce perfusion.',
      source: 'flag',
    })
  }

  // Neurologic
  if (flags.includes('Head hit / sports injury')) {
    add({
      category: 'Neuro',
      label: 'Head injury flag',
      detail: 'The family marked “Head hit / sports injury” in the safety screen.',
      source: 'flag',
    })
  }
  if (/seizure|convulsion|unconscious|hard to wake|stiff neck|worst[- ]ever headache|confus|passed out|fainted/.test(text)) {
    add({
      category: 'Neuro',
      label: 'Neurologic warning sign',
      detail: 'Description includes seizure, fainting, confusion, hard to wake, stiff neck, or worst-ever headache.',
      source: 'symptom',
    })
  }

  const emergencyCategories = new Set<RedFlagCategory>(['Airway', 'Breathing'])
  const urgentCategories = new Set<RedFlagCategory>(['Perfusion', 'Neuro'])
  const hasEmergency = triggers.some((trigger) => emergencyCategories.has(trigger.category))
  const hasUrgent = triggers.some((trigger) => urgentCategories.has(trigger.category))

  let level: TriageLevel = base.level
  if (hasEmergency) level = 'emergency'
  else if (hasUrgent && (level === 'routine' || level === 'soon')) level = 'urgent'

  const priority: Record<TriageLevel, number> = { emergency: 3, urgent: 2, soon: 1, routine: 0 }
  if (priority[level] < priority[base.level]) level = base.level

  const triggerReasons = triggers.map((trigger) => `${trigger.category}: ${trigger.detail}`)
  const reasons = Array.from(new Set([...triggerReasons, ...base.reasons])).slice(0, 6)

  const escalated = level !== base.level
  if (level === 'emergency') {
    return {
      level,
      label: 'Emergency signs — call 911 or go to the ER now',
      advice: 'Do not wait for an appointment. Call 911 or go to the nearest emergency department.',
      reasons,
      suggestedFlags: base.suggestedFlags,
      triggers,
      escalated,
    }
  }
  if (level === 'urgent') {
    return {
      level,
      label: 'Urgent — same-day call or visit',
      advice: 'Call the clinic now or seek same-day care. Go to the ER if breathing or alertness changes.',
      reasons,
      suggestedFlags: base.suggestedFlags,
      triggers,
      escalated,
    }
  }
  return { ...base, reasons, triggers, escalated }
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

export type SoapNote = {
  subjective: string
  objective: string
  assessment: string
  plan: string
  full: string
}

/** Clinician-ready SOAP note built from the family's intake data. */
export function buildSoap(data: PassData): SoapNote {
  const concerns = getAllConcerns(data)
  const who = [data.patientName || 'Patient', data.age ? `age ${data.age}` : null, data.weight || null]
    .filter(Boolean)
    .join(', ')
  const subjective = [
    `${who}${data.relationship ? ` (${data.relationship})` : ''} reports ${concerns.join(', ') || 'a checkup concern'} for ${data.duration}${data.course ? `, ${data.course.toLowerCase()}` : ''}.`,
    data.description ? `In their own words: ${data.description}` : null,
    data.triggers ? `Worse with ${data.triggers}.` : null,
    data.relievers ? `Relieved by ${data.relievers}.` : null,
    data.medsTried ? `Home care tried: ${data.medsTried}.` : null,
  ]
    .filter(Boolean)
    .join(' ')

  const objective = [
    data.temperature ? `Temperature: ${data.temperature}.` : 'Temperature: not measured.',
    data.vitals ? `Vitals / habits: ${data.vitals}.` : null,
    data.allergies ? `Known allergies: ${data.allergies}.` : 'Known allergies: none reported.',
    data.conditions ? `Chronic conditions: ${data.conditions}.` : null,
    data.redFlags?.length ? `Safety screening checked: ${data.redFlags.join(', ')}.` : 'Safety screening: no flags checked.',
  ]
    .filter(Boolean)
    .join(' ')

  const urgency = getUrgencyMeta(data.severity, data.redFlags)
  const assessment = [
    `Patient-reported ${concerns.join(', ') || 'concern'} lasting ${data.duration}${data.course ? `, ${data.course.toLowerCase()}` : ''}.`,
    `Reported urgency ${urgency.score}/10 (${urgency.level.toLowerCase()}).`,
    data.visitGoal ? `Visit goal: ${data.visitGoal}.` : null,
    'No diagnosis made — this is an educational visit-prep summary.',
  ]
    .filter(Boolean)
    .join(' ')

  const plan = [
    data.triageChoice === '911'
      ? 'Family selected: call 911 now.'
      : data.triageChoice === 'nurse'
        ? 'Family selected: call the nurse line today.'
        : data.triageChoice === 'routine'
          ? 'Family selected: routine visit.'
          : null,
    data.question ? `1) ${data.question}` : null,
    data.extraQuestion ? `2) ${data.extraQuestion}` : null,
    ...(data.pinnedQuestions ?? []).map((q, i) => `${i + (data.extraQuestion ? 3 : 2)}) ${q}`),
    data.visitGoal ? `Goal: ${data.visitGoal}.` : null,
    'Confirm diagnosis, treatment, and follow-up with the clinician.',
  ]
    .filter(Boolean)
    .join(' ')

  return {
    subjective,
    objective,
    assessment,
    plan,
    full: [
      `SOAP — ${data.patientName || 'Patient'} · ${data.passId}`,
      `S (Subjective): ${subjective}`,
      `O (Objective): ${objective}`,
      `A (Assessment): ${assessment}`,
      `P (Plan): ${plan}`,
    ].join('\n'),
  }
}

export type TrajectoryTrend = 'Improving' | 'Stable' | 'Worsening' | 'Fluctuating' | 'Not specified'

export type TrajectoryMilestone = {
  label: string
  detail: string
  status: 'done' | 'current' | 'watch'
}

export type SymptomTrajectory = {
  onset: string
  duration: string
  trend: TrajectoryTrend
  severity: number
  urgencyLevel: 'Low' | 'Moderate' | 'High'
  milestones: TrajectoryMilestone[]
}

/** Structured onset, duration, severity trend, and milestone timeline. */
export function buildTrajectory(data: PassData): SymptomTrajectory {
  const urgency = getUrgencyMeta(data.severity, data.redFlags)
  const course = (data.course ?? '').toLowerCase()
  const trend: TrajectoryTrend = course.includes('worse')
    ? 'Worsening'
    : course.includes('improving') || course.includes('better')
      ? 'Improving'
      : course.includes('comes') || course.includes('goes')
        ? 'Fluctuating'
        : course.includes('same')
          ? 'Stable'
          : 'Not specified'

  const milestones: TrajectoryMilestone[] = [
    {
      label: 'Symptom onset',
      detail: data.duration ? `Started: ${data.duration}` : 'Onset not recorded',
      status: 'done',
    },
  ]
  if (data.temperature) {
    milestones.push({ label: 'Temperature reading', detail: data.temperature, status: 'done' })
  }
  if (data.redFlags?.length) {
    milestones.push({
      label: 'Safety flags present',
      detail: data.redFlags.join(', '),
      status: hasHighRiskFlag(data.redFlags) ? 'watch' : 'done',
    })
  }
  milestones.push({
    label: 'Current status',
    detail: data.course ? `${data.course} · impact ${urgency.score}/10` : `Impact ${urgency.score}/10`,
    status: 'current',
  })
  milestones.push({
    label: 'Next step',
    detail:
      urgency.level === 'High'
        ? 'Same-day clinical review; call 911 for emergency signs.'
        : urgency.level === 'Moderate'
          ? 'Bring to the visit and mention the trend.'
          : 'Discuss at the next scheduled visit.',
    status: 'watch',
  })

  return {
    onset: data.duration || 'Not recorded',
    duration: data.duration || 'Not recorded',
    trend,
    severity: urgency.score,
    urgencyLevel: urgency.level,
    milestones,
  }
}

export type FollowUpGroup = 'Red flags to watch' | 'Home care tracking' | 'When to call the pediatrician' | 'Next appointment'

export type FollowUpTask = {
  id: string
  group: FollowUpGroup
  label: string
  detail?: string
}

/** Actionable follow-up checklist for parents and clinic staff. */
export function buildFollowUpChecklist(data: PassData): FollowUpTask[] {
  const tasks: FollowUpTask[] = [
    {
      id: 'er-signs',
      group: 'Red flags to watch',
      label: 'Go to the ER or call 911 for trouble breathing, blue lips, seizure, fainting, or a child who is hard to wake.',
    },
    {
      id: 'urgent-signs',
      group: 'Red flags to watch',
      label: 'Call the clinic today for a fever in a baby under 3 months, worsening pain, or inability to keep fluids down.',
    },
  ]
  if (data.redFlags?.length) {
    tasks.push({
      id: 'flagged',
      group: 'Red flags to watch',
      label: `Monitor the flagged signs: ${data.redFlags.join(', ')}.`,
      detail: 'Return sooner if any sign gets worse or a new one appears.',
    })
  }
  tasks.push(
    {
      id: 'hydration',
      group: 'Home care tracking',
      label: 'Track fluids: small, frequent sips; note urine output and wet diapers.',
    },
    {
      id: 'medication',
      group: 'Home care tracking',
      label: data.medsTried
        ? `Medication log: record each dose and time (last noted: ${data.medsTried}).`
        : 'Medication log: record each dose, time, and response.',
    },
    {
      id: 'temperature',
      group: 'Home care tracking',
      label: data.temperature
        ? `Recheck temperature with the same method (last: ${data.temperature}).`
        : 'Recheck temperature if the child feels warm.',
    },
    {
      id: 'call-pcp',
      group: 'When to call the pediatrician',
      label: 'Call the pediatrician if symptoms are not improving after 48–72 hours, fever lasts more than 3 days, or the child stops eating or drinking.',
    },
    {
      id: 'call-sooner',
      group: 'When to call the pediatrician',
      label: 'Call sooner if the trend moves from improving or stable to worsening.',
    },
    {
      id: 'next-visit',
      group: 'Next appointment',
      label: 'Confirm the follow-up date, time, and clinic location.',
      detail: 'Next appointment: ______________________  Provider: ______________________',
    },
  )
  return tasks
}

/** Evaluate triage from a completed PassData object (scenarios, saved passes, handoffs). */
export function evaluateTriageForPass(data: PassData): TriageResult {
  const labels = getAllConcerns(data)
  const symptomIds = concerns
    .filter((item) => labels.some((label) => label.toLowerCase() === item.label.toLowerCase()))
    .map((item) => item.id)
  const durationMap: Record<string, string> = {
    'A day or two': 'days',
    'About a week': 'week',
    'A few weeks+': 'weeks',
    'Comes and goes': 'onoff',
  }
  return evaluateTriage({
    symptomIds,
    customSymptoms: data.customSymptoms,
    concernLabels: labels,
    description: data.description,
    durationId: durationMap[data.duration] ?? '',
    course: data.course,
    redFlags: data.redFlags,
    temperature: data.temperature,
    age: data.age,
  })
}

/** Complete EHR-ready plain-text intake: demographics + SBAR + SOAP. */
export function buildFullIntakeText(data: PassData): string {
  const sbar = buildSbar(data)
  const soap = buildSoap(data)
  const concernsList = getAllConcerns(data)
  return [
    `PediTalk Full Clinical Intake — ${data.patientName || 'Patient'} · ${data.passId}`,
    `Patient: ${data.patientName || 'Patient'}${data.age ? ` · Age ${data.age}` : ''}${data.weight ? ` · ${data.weight}` : ''}`,
    `Submitted by: ${data.submittedBy || data.relationship || 'Self / Teen'}`,
    data.subjectRole ? `Subject role: ${data.subjectRole}` : null,
    data.consentNote ? `Consent / proxy note: ${data.consentNote}` : null,
    data.dob ? `DOB: ${data.dob}` : null,
    `Presenting concerns: ${concernsList.join(', ') || 'Checkup concern'}`,
    `Duration: ${data.duration}${data.course ? ` · ${data.course}` : ''}`,
    `Temperature: ${data.temperature || 'Not measured'}`,
    `Vitals: ${data.vitals || 'Not recorded'}`,
    `Allergies: ${data.allergies || 'None reported'}`,
    data.conditions ? `Chronic conditions: ${data.conditions}` : null,
    data.activeMeds ? `Active medications: ${data.activeMeds}` : null,
    data.pharmacy ? `Preferred pharmacy: ${data.pharmacy}` : null,
    data.pediatrician ? `Primary pediatrician: ${data.pediatrician}` : null,
    `Meds / home care tried: ${data.medsTried || 'None reported'}`,
    `Safety flags: ${data.redFlags?.length ? data.redFlags.join(', ') : 'None checked'}`,
    `Priority question: ${data.question}`,
    data.extraQuestion ? `Additional question: ${data.extraQuestion}` : null,
    '',
    sbar.full,
    '',
    soap.full,
    '',
    'Educational summary only — not medical advice. In an emergency, call 911.',
  ]
    .filter((line): line is string => line !== null)
    .join('\n')
}

/** Ready-to-print after-visit / school-return draft for the family and clinic. */
export function buildSchoolReturnTemplate(data: PassData): string {
  const concernsList = getAllConcerns(data)
  const visitDate = data.date || '______________________'
  const patient = data.patientName || '______________________'
  const weight = data.weight || '______'
  return [
    'AFTER-VISIT / SCHOOL RETURN TEMPLATE',
    `Visit date: ${visitDate}`,
    `Patient: ${patient}${data.age ? ` · Age ${data.age}` : ''} · Weight: ${weight}`,
    'Seen at: ______________________________   Provider: ______________________________',
    `Reason for visit: ${concernsList.join(', ') || '______________________________'}`,
    'Return to school/work: ______________________',
    'Return guidance: typically 24 hours fever-free without fever-reducing medicine and able to take part in class.',
    'Activity restrictions: No PE/sports until cleared · No lifting over ______ lb · Other: ______________',
    `Medications / home care: ${data.medsTried || 'Follow the clinician’s written instructions.'}`,
    'Follow-up appointment: ______________________   Clinic phone: ______________________',
    'Provider signature: ______________________________   Date: ______________',
    'Parent/clinic draft only — the treating clinician must complete and sign this form.',
  ].join('\n')
}

export type ReadinessItemId = 'vitals' | 'onset' | 'meds' | 'allergies' | 'question'

export type ReadinessItem = {
  id: ReadinessItemId
  label: string
  complete: boolean
}

/** Intake completeness items used by the visit readiness meter. */
export function getIntakeReadiness(data: Partial<PassData>): ReadinessItem[] {
  return [
    { id: 'vitals', label: 'Vitals', complete: Boolean(data.vitals?.trim() || data.temperature?.trim()) },
    { id: 'onset', label: 'Onset', complete: Boolean(data.duration?.trim()) },
    { id: 'meds', label: 'Meds', complete: Boolean(data.medsTried?.trim()) },
    { id: 'allergies', label: 'Allergies', complete: Boolean(data.allergies?.trim()) },
    { id: 'question', label: 'Priority Question', complete: Boolean(data.question?.trim()) },
  ]
}
