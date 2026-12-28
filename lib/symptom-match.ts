import { durations, guideTopics, type GuideTopic } from './peditalk-data'

export type VisitBrief = {
  nonce: number
  raw: string
  label: string
  topic: GuideTopic
  durationId: string | null
  durationLabel: string | null
  urgent: boolean
  keywords: string[]
  relatedTerms: string[]
  redFlags: string[]
}

const topicKeywords: Record<string, string[]> = {
  head: ['head', 'headache', 'migraine', 'ear', 'ears', 'earache', 'eye', 'eyes', 'vision', 'dizzy', 'dizziness', 'hearing', 'concussion'],
  throat: ['throat', 'swallow', 'tonsil', 'tonsils', 'strep', 'gland', 'glands', 'neck', 'voice', 'hoarse', 'mouth', 'sinus', 'sinuses', 'nose', 'cold', 'fever'],
  lungs: ['cough', 'coughing', 'breath', 'breathe', 'breathing', 'wheeze', 'wheezing', 'chest', 'asthma', 'lung', 'lungs', 'inhaler', 'congested', 'congestion'],
  heart: ['heart', 'pulse', 'heartbeat', 'palpitations', 'blood pressure', 'vitals', 'fainting', 'chest pain'],
  stomach: ['stomach', 'belly', 'nausea', 'nauseous', 'vomit', 'vomiting', 'diarrhea', 'constipation', 'appetite', 'digestion', 'abdomen'],
  sleep: ['tired', 'exhausted', 'sleep', 'sleepy', 'insomnia', 'energy', 'fatigue', 'weak', 'nap', 'drained', 'pale', 'cold hands'],
  sports: ['knee', 'ankle', 'shoulder', 'wrist', 'elbow', 'back', 'hip', 'foot', 'leg', 'arm', 'sprain', 'sprained', 'twisted', 'joint', 'joints', 'practice', 'soccer', 'basketball', 'football', 'running', 'swelling', 'bruise', 'growing pains'],
  stress: ['stress', 'stressed', 'anxious', 'anxiety', 'worry', 'worried', 'sad', 'mood', 'focus', 'school', 'panic', 'lonely', 'overwhelmed', 'angry', 'motivation'],
}

const termsByTopic: Record<string, string[]> = {
  head: ['Otitis Media', 'Vital Signs', 'Febrile'],
  throat: ['Strep', 'Tonsillitis', 'Viral Infection'],
  lungs: ['Inhaler', 'Viral Infection', 'Vital Signs'],
  heart: ['Vital Signs', 'Febrile', 'BMI'],
  stomach: ['Viral Infection', 'Vital Signs', 'BMI'],
  sleep: ['Ferritin', 'Growth Percentile', 'BMI'],
  sports: ['Growth Plates', 'Vital Signs', 'Growth Percentile'],
  stress: ['Vital Signs', 'Immunization', 'Growth Percentile'],
}

const redFlagsByTopic: Record<string, string[]> = {
  head: ['Sudden, worst-ever headache', 'Headache after a hit to the head', 'Stiff neck with fever'],
  throat: ['Drooling or can’t swallow', 'Trouble opening the mouth', 'Fever over 104°F (40°C)'],
  lungs: ['Struggling to breathe or speak', 'Lips or face turning blue', 'Ribs pulling in with each breath'],
  heart: ['Chest pain with fainting', 'Heart racing at rest with dizziness', 'Blue lips or trouble breathing'],
  stomach: ['Blood in vomit or stool', 'Severe belly pain with a stiff stomach', 'Can’t keep fluids down'],
  sleep: ['Fainting or near-fainting', 'Unexplained weight loss', 'Night sweats with fever'],
  sports: ['Can’t put weight on it', 'A limb looks bent or deformed', 'Numbness or tingling'],
  stress: ['Thoughts of self-harm', 'Not eating or sleeping for days', 'Feeling unsafe at home or school'],
}

const urgentPatterns = [
  /can'?t breathe|cannot breathe|can'?t catch (my )?breath/,
  /chest pain/,
  /passed out|fainted|unconscious/,
  /seizure/,
  /suicid|kill myself|self[- ]?harm|hurt myself/,
  /blue lips|turning blue/,
  /swallowed (a )?(battery|magnet|poison)/,
]

function detectDuration(text: string) {
  if (/on and off|comes and goes|sometimes|every now|off and on/.test(text)) return 'onoff'
  if (/today|yesterday|this morning|last night|1 day|one day|2 days|two days|a day|couple (of )?days/.test(text)) return 'days'
  if (/month|months|weeks|[3-9] ?weeks|forever|since (summer|spring|fall|winter|school)/.test(text)) return 'weeks'
  if (/week|[3-7] ?days|few days|several days/.test(text)) return 'week'
  return null
}

function tidyLabel(raw: string) {
  const firstClause = raw.split(/[.!?\n]/)[0].trim()
  const cleaned = firstClause.replace(/^(i have|i've had|i have had|i feel|i'm|im|my)\s+/i, '').trim()
  const base = cleaned || firstClause || raw.trim()
  const clipped = base.length > 38 ? `${base.slice(0, 36).trimEnd()}…` : base
  return clipped.charAt(0).toUpperCase() + clipped.slice(1)
}

export function buildBrief(raw: string, nonce: number): VisitBrief {
  const text = raw.toLowerCase()
  let best = guideTopics.find((topic) => topic.id === 'sleep') ?? guideTopics[0]
  let bestScore = 0
  let keywords: string[] = []

  for (const topic of guideTopics) {
    const hits = (topicKeywords[topic.id] ?? []).filter((k) => new RegExp(`\\b${k}\\b`).test(text))
    if (hits.length > bestScore) {
      best = topic
      bestScore = hits.length
      keywords = hits
    }
  }

  const durationId = detectDuration(text)
  const durationLabel = durations.find((d) => d.id === durationId)?.label ?? null

  return {
    nonce,
    raw: raw.trim(),
    label: tidyLabel(raw),
    topic: best,
    durationId,
    durationLabel,
    urgent: urgentPatterns.some((p) => p.test(text)),
    keywords,
    relatedTerms: termsByTopic[best.id] ?? [],
    redFlags: redFlagsByTopic[best.id] ?? [],
  }
}

export const symptomExamples = [
  'My left ear has hurt for 3 days',
  'I get dizzy after basketball practice',
  'Coughing every night for two weeks',
  'Always tired even after 9 hours of sleep',
  'My knee clicks and swells after running',
  'Sore throat and swollen glands since yesterday',
  'Stressed about school and can’t focus',
]
