import type { PassData } from '@/lib/pass-types'
import { getAllConcerns } from '@/lib/pass-types'
import { getUrgencyMeta } from '@/lib/share-link'
import { buildPortalMessage, buildSbar, getDosingReferences } from '@/lib/clinical'

async function loadQrImage(passId: string) {
  const svg = document.querySelector(`[data-qr="${CSS.escape(passId)}"] svg`)
  if (!svg) return null
  const markup = new XMLSerializer().serializeToString(svg)
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }))
  try {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error('QR image failed to load'))
      img.src = url
    })
    return img
  } catch {
    return null
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function passToText(data: PassData) {
  const who = [
    data.patientName,
    data.age ? `Age ${data.age}` : null,
    data.weight ? `Weight ${data.weight}` : null,
    data.relationship ? `(${data.relationship})` : null,
  ]
    .filter(Boolean)
    .join(', ')
  const urgency = getUrgencyMeta(data.severity, data.redFlags)
  const allSymptoms = getAllConcerns(data)
  const stamp = [data.date, data.time].filter(Boolean).join(' · ')
  const sbar = buildSbar(data)
  return [
    `PediTalk Pediatric Checkup Pass — ${stamp}`,
    `URGENCY: ${urgency.label}`,
    ...(who ? [`Patient: ${who}`] : []),
    `Concerns: ${allSymptoms.join(', ')}`,
    ...(data.description ? [`What happened: ${data.description}`] : []),
    `Duration: ${data.duration}${data.course ? ` · ${data.course}` : ''}`,
    ...(data.triggers ? [`Triggers / Worsens: ${data.triggers}`] : []),
    ...(data.relievers ? [`What helps: ${data.relievers}`] : []),
    ...(data.temperature ? [`Temperature: ${data.temperature}`] : []),
    ...(data.vitals ? [`Vitals: ${data.vitals}`] : []),
    ...(data.redFlags?.length ? [`Associated flags: ${data.redFlags.join(', ')}`] : ['Associated flags: None checked']),
    ...(data.medsTried ? [`Meds / Home care tried: ${data.medsTried}`] : []),
    ...(data.allergies ? [`Allergies: ${data.allergies}`] : []),
    ...(data.visitGoal ? [`Visit Goal: ${data.visitGoal}`] : []),
    `Priority Question: ${data.question}`,
    ...(data.extraQuestion ? [`Second Question: ${data.extraQuestion}`] : []),
    ...(data.pinnedQuestions?.length ? [`Pinned Questions: ${data.pinnedQuestions.join(' | ')}`] : []),
    '',
    sbar.full,
    '',
    `Pass ID: ${data.passId}`,
  ].join('\n')
}

/** One-click text for MyChart / patient portal messages. */
export function passToPortalText(data: PassData) {
  return buildPortalMessage(data)
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

/** Apple-Wallet-style stacked pass (PNG download). */
export async function downloadPassPng(data: PassData) {
  const scale = 2
  const W = 460
  const font = getComputedStyle(document.body).fontFamily
  const mono = 'ui-monospace, monospace'
  const ivory = '#FAF8F5'
  const ink = '#111827'
  const urgency = getUrgencyMeta(data.severity, data.redFlags)
  const allSymptoms = getAllConcerns(data).join(' · ')
  const sbar = buildSbar(data)

  const measure = document.createElement('canvas').getContext('2d')
  if (!measure) return
  measure.font = `700 21px ${font}`
  const concernLines = wrap(measure, allSymptoms || data.concern, W - 52).slice(0, 3)
  measure.font = `500 12.5px ${font}`
  const descLines = data.description ? wrap(measure, data.description, W - 52).slice(0, 4) : []
  measure.font = `600 14px ${font}`
  const qLines = wrap(measure, data.question, W - 84).slice(0, 3)
  measure.font = `500 11.5px ${font}`
  const sbarLines = [
    { label: 'S', text: sbar.situation },
    { label: 'B', text: sbar.background },
    { label: 'A', text: sbar.assessment },
    { label: 'R', text: sbar.request },
  ].map((row) => ({
    label: row.label,
    lines: wrap(measure, row.text, W - 92).slice(0, 3),
  }))
  const sbarH = sbarLines.reduce((sum, row) => sum + row.lines.length * 15 + 10, 0) + 30
  const hasVitals = Boolean(data.vitals)
  const dosing = getDosingReferences(data.weight).references[0]
  const hasSafety = Boolean(data.allergies || data.temperature || data.medsTried || hasVitals)

  const H =
    500 +
    concernLines.length * 25 +
    descLines.length * 17 +
    qLines.length * 20 +
    sbarH +
    (hasSafety ? 64 : 0) +
    (dosing ? 22 : 0)

  const canvas = document.createElement('canvas')
  canvas.width = W * scale
  canvas.height = H * scale
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.scale(scale, scale)

  // Stacked wallet cards behind the pass
  ctx.fillStyle = '#D9CDBA'
  ctx.beginPath()
  ctx.roundRect(20, 18, W - 40, H - 18, 30)
  ctx.fill()
  ctx.fillStyle = '#E5DCCB'
  ctx.beginPath()
  ctx.roundRect(10, 9, W - 20, H - 9, 30)
  ctx.fill()

  ctx.fillStyle = '#059669'
  ctx.beginPath()
  ctx.roundRect(0, 0, W, H, 30)
  ctx.fill()

  // Urgency top stripe
  ctx.fillStyle = urgency.accentHex
  ctx.beginPath()
  ctx.roundRect(0, 0, W, 40, [30, 30, 0, 0])
  ctx.fill()
  ctx.fillStyle = urgency.level === 'Moderate' ? ink : '#FFFFFF'
  ctx.font = `800 11px ${mono}`
  ctx.fillText(urgency.label, 24, 25)
  ctx.textAlign = 'right'
  ctx.fillText(data.passId, W - 24, 25)
  ctx.textAlign = 'left'

  // Brand header
  ctx.fillStyle = ivory
  ctx.font = `800 20px ${font}`
  ctx.fillText('PediTalk Wallet Pass', 24, 72)
  ctx.textAlign = 'right'
  ctx.font = `500 11px ${mono}`
  ctx.globalAlpha = 0.85
  ctx.fillText([data.date, data.time].filter(Boolean).join(' · '), W - 24, 71)
  ctx.globalAlpha = 1
  ctx.textAlign = 'left'

  let y = 96
  // Patient box
  ctx.fillStyle = 'rgba(250,248,245,0.14)'
  ctx.beginPath()
  ctx.roundRect(24, y, W - 48, 48, 14)
  ctx.fill()
  ctx.fillStyle = ivory
  ctx.font = `700 15px ${font}`
  const patientParts = [data.patientName || 'Patient', data.age ? `Age ${data.age}` : null, data.weight || null]
    .filter(Boolean)
    .join(' · ')
  ctx.fillText(patientParts, 38, y + 21)
  ctx.font = `600 11px ${font}`
  ctx.globalAlpha = 0.85
  ctx.fillText(data.relationship || 'Self / Teen', 38, y + 37)
  ctx.globalAlpha = 1
  y += 68

  const label = (text: string, x: number, ly: number) => {
    ctx.fillStyle = ivory
    ctx.globalAlpha = 0.75
    ctx.font = `700 10px ${mono}`
    ctx.fillText(text.toUpperCase(), x, ly)
    ctx.globalAlpha = 1
  }

  label('Presenting concerns', 24, y)
  ctx.fillStyle = ivory
  ctx.font = `700 21px ${font}`
  concernLines.forEach((l, i) => ctx.fillText(l, 24, y + 24 + i * 25))
  y += 24 + concernLines.length * 25

  if (descLines.length) {
    label('What happened', 24, y)
    ctx.font = `500 12.5px ${font}`
    descLines.forEach((l, i) => ctx.fillText(l, 24, y + 18 + i * 17))
    y += descLines.length * 17 + 26
  }

  label('Duration & course', 24, y)
  ctx.font = `600 14px ${font}`
  ctx.fillText(`${data.duration}${data.course ? ` · ${data.course}` : ''}`, 24, y + 19)
  y += 38

  if (hasSafety) {
    ctx.fillStyle = 'rgba(17,24,39,0.22)'
    ctx.beginPath()
    ctx.roundRect(24, y, W - 48, 50, 12)
    ctx.fill()
    ctx.fillStyle = ivory
    ctx.font = `600 11px ${font}`
    const safetyLine = [
      data.temperature ? `Temp: ${data.temperature}` : null,
      data.allergies ? `Allergies: ${data.allergies}` : null,
      data.medsTried ? `Meds: ${data.medsTried}` : null,
      data.vitals ? `Vitals: ${data.vitals}` : null,
    ]
      .filter(Boolean)
      .join('  ·  ')
    const safetyLines = wrap(ctx, safetyLine, W - 76).slice(0, 2)
    safetyLines.forEach((l, i) => ctx.fillText(l, 36, y + 21 + i * 16))
    y += 64
  }

  if (dosing) {
    ctx.fillStyle = ivory
    ctx.globalAlpha = 0.85
    ctx.font = `600 10.5px ${font}`
    ctx.fillText(`Dosing ref: ${dosing.drug} ${dosing.doseRange}`, 24, y)
    ctx.globalAlpha = 1
    y += 22
  }

  // Ticket divider
  ctx.fillStyle = '#E5DCCB'
  ctx.beginPath()
  ctx.arc(0, y, 11, 0, Math.PI * 2)
  ctx.arc(W, y, 11, 0, Math.PI * 2)
  ctx.fill()
  ctx.setLineDash([6, 6])
  ctx.strokeStyle = 'rgba(250,248,245,0.35)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(18, y)
  ctx.lineTo(W - 18, y)
  ctx.stroke()
  ctx.setLineDash([])
  y += 24

  label('Priority question for the doctor', 24, y)
  ctx.font = `600 14px ${font}`
  const boxH = qLines.length * 20 + 22
  ctx.fillStyle = '#F97316'
  ctx.beginPath()
  ctx.roundRect(24, y + 10, W - 48, boxH, 14)
  ctx.fill()
  ctx.fillStyle = ink
  qLines.forEach((l, i) => ctx.fillText(l, 38, y + 33 + i * 20))
  y += boxH + 24

  // SBAR block
  label('30-second SBAR script', 24, y)
  y += 10
  sbarLines.forEach((row) => {
    const rowH = row.lines.length * 15 + 8
    ctx.fillStyle = 'rgba(250,248,245,0.12)'
    ctx.beginPath()
    ctx.roundRect(24, y, W - 48, rowH, 8)
    ctx.fill()
    ctx.fillStyle = '#FDE68A'
    ctx.font = `800 11px ${mono}`
    ctx.fillText(row.label, 34, y + 15)
    ctx.fillStyle = ivory
    ctx.font = `500 11.5px ${font}`
    row.lines.forEach((l, i) => ctx.fillText(l, 52, y + 15 + i * 15))
    y += rowH + 4
  })
  y += 8

  // QR footer
  const qrBoxY = Math.max(y, H - 128)
  ctx.fillStyle = ivory
  ctx.beginPath()
  ctx.roundRect(24, qrBoxY, W - 48, 104, 16)
  ctx.fill()

  const qrImage = await loadQrImage(data.passId)
  if (qrImage) ctx.drawImage(qrImage, 36, qrBoxY + 12, 80, 80)

  ctx.fillStyle = ink
  ctx.font = `700 10px ${mono}`
  ctx.fillText('SCAN FOR FULL CLINICAL', 132, qrBoxY + 42)
  ctx.fillText('SUMMARY & PRINT VIEW', 132, qrBoxY + 58)
  ctx.fillStyle = '#5B6170'
  ctx.font = `500 11px ${font}`
  ctx.fillText('Opens standalone doctor report.', 132, qrBoxY + 80)

  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'))
  if (!blob) return
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `peditalk-pass-${data.passId}.png`
  a.click()
  URL.revokeObjectURL(url)
}
