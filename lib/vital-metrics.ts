import type { PassData } from './pass-types'
import { parseWeight } from './clinical'
import { getUrgencyMeta } from './share-link'

export type VitalMetrics = {
  age: string
  weightKg: string
  weightLbs: string
  weightFull: string
  temp: string
  hr: string
  rr: string
  spo2: string
  severity: string
  severityScore: number
  severityLevel: string
}

function firstMatch(text: string, patterns: RegExp[]): string | null {
  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match?.[1]) return match[1]
  }
  return null
}

/** Pull scannable clinical metrics out of a pass for headers, strips, and print. */
export function extractVitalMetrics(data: PassData): VitalMetrics {
  const vitals = data.vitals ?? ''
  const hr = firstMatch(vitals, [/\bhr\b\s*[:=]?\s*(\d{2,3})/i, /(\d{2,3})\s*bpm/i])
  const rr = firstMatch(vitals, [
    /\brr\b\s*[:=]?\s*(\d{1,2})/i,
    /\bresp(?:iratory)?(?:\s+rate)?\b\s*[:=]?\s*(\d{1,2})/i,
    /(\d{1,2})\s*\/\s*min/i,
  ])
  const spo2 = firstMatch(vitals, [
    /spo2\s*[:=]?\s*(\d{2,3})/i,
    /sat(?:uration)?\s*[:=]?\s*(\d{2,3})/i,
    /(\d{2,3})\s*%/,
  ])
  const weight = parseWeight(data.weight)
  const urgency = getUrgencyMeta(data.severity, data.redFlags)

  return {
    age: data.age?.trim() || '—',
    weightKg: weight.kg ? `${weight.kg} kg` : '—',
    weightLbs: weight.lbs ? `${weight.lbs} lbs` : '',
    weightFull: weight.kg && weight.lbs ? `${weight.kg} kg / ${weight.lbs} lbs` : data.weight?.trim() || '—',
    temp: data.temperature?.trim() || '—',
    hr: hr ? `${hr} bpm` : '—',
    rr: rr ? `${rr}/min` : '—',
    spo2: spo2 ? `${spo2}%` : '—',
    severity: `${urgency.score}/10`,
    severityScore: urgency.score,
    severityLevel: urgency.level,
  }
}
