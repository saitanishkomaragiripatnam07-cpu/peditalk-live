'use client'

export type CareLocation = {
  zip?: string
  lat?: number
  lng?: number
}

export type NurseChecklistItem = {
  id: 'temp' | 'meds' | 'hydration' | 'breathing'
  label: string
  hint: string
}

export const NURSE_CHECKLIST_ITEMS: NurseChecklistItem[] = [
  {
    id: 'temp',
    label: 'Current temperature',
    hint: 'Take it now and note the time and method (oral, ear, rectally).',
  },
  {
    id: 'meds',
    label: 'Last OTC dose and time',
    hint: 'Medicine name, amount, and the exact time of the last dose.',
  },
  {
    id: 'hydration',
    label: 'Hydration check',
    hint: 'How much drank in the last 4 hours, wet diapers, tears, and dry mouth.',
  },
  {
    id: 'breathing',
    label: 'Breathing check',
    hint: 'Fast breathing, ribs pulling in, wheezing, or trouble speaking.',
  },
]

export function isUsZip(value: string): boolean {
  return /^\d{5}(-\d{4})?$/.test(value.trim())
}

/** Google Maps search URL for nearby pediatric urgent care clinics. */
export function pediatricUrgentCareUrl(location: CareLocation): string {
  const zip = location.zip?.trim()
  if (typeof location.lat === 'number' && typeof location.lng === 'number') {
    return `https://www.google.com/maps/search/pediatric+urgent+care/@${location.lat},${location.lng},13z`
  }
  const query = zip ? `pediatric urgent care near ${zip}` : 'pediatric urgent care near me'
  return `https://www.google.com/maps/search/${encodeURIComponent(query)}`
}

/** Normalize a user-typed ZIP code to the first 5 digits. */
export function cleanZip(value: string): string {
  return value.replace(/[^\d]/g, '').slice(0, 5)
}
