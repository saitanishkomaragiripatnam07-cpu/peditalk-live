'use client'

function pad(value: number) {
  return String(value).padStart(2, '0')
}

function icsDate(date: Date) {
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
}

/** Builds a single-event .ics string for an all-day follow-up visit. */
export function buildFollowUpIcs(input: {
  date: string
  title: string
  description?: string
  passId?: string
}): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) return null
  const [y, m, d] = input.date.split('-').map(Number)
  if (!y || !m || !d) return null
  const start = new Date(Date.UTC(y, m - 1, d, 14, 0, 0))
  const end = new Date(Date.UTC(y, m - 1, d, 15, 0, 0))
  const stamp = new Date()
  const uid = `peditalk-followup-${input.passId ?? 'visit'}-${input.date}@mypeditalk.com`
  const escape = (text: string) =>
    text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PediTalk//Follow-Up//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${icsDate(stamp)}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${escape(input.title)}`,
    input.description ? `DESCRIPTION:${escape(input.description)}` : '',
    'BEGIN:VALARM',
    'TRIGGER:-PT1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escape(input.title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean)
  return lines.join('\r\n')
}

export function downloadIcs(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename.endsWith('.ics') ? filename : `${filename}.ics`
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
