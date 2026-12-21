import type { PassData } from '@/lib/pass-types'
import { getAllConcerns } from '@/lib/pass-types'
import { getUrgencyMeta } from '@/lib/share-link'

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
    ...(data.redFlags?.length ? [`Associated flags: ${data.redFlags.join(', ')}`] : ['Associated flags: None checked']),
    ...(data.medsTried ? [`Meds / Home care tried: ${data.medsTried}`] : []),
    ...(data.allergies ? [`Allergies: ${data.allergies}`] : []),
    ...(data.visitGoal ? [`Visit Goal: ${data.visitGoal}`] : []),
    `Priority Question: ${data.question}`,
    ...(data.extraQuestion ? [`Second Question: ${data.extraQuestion}`] : []),
    `Pass ID: ${data.passId}`,
  ].join('\n')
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

export async function downloadPassPng(data: PassData) {
  const scale = 2
  const W = 440
  const font = getComputedStyle(document.body).fontFamily
  const mono = 'ui-monospace, monospace'
  const ivory = '#FAF8F5'
  const ink = '#111827'
  const urgency = getUrgencyMeta(data.severity, data.redFlags)
  const allSymptoms = getAllConcerns(data).join(' · ')

  const measure = document.createElement('canvas').getContext('2d')
  if (!measure) return
  measure.font = `700 22px ${font}`
  const concernLines = wrap(measure, allSymptoms || data.concern, W - 56).slice(0, 3)
  measure.font = `500 13px ${font}`
  const descLines = data.description ? wrap(measure, data.description, W - 56).slice(0, 4) : []
  measure.font = `600 15px ${font}`
  const qLines = wrap(measure, data.question, W - 88).slice(0, 3)
  const hasSafety = Boolean(data.allergies || data.temperature || data.medsTried)
  const safetyH = hasSafety ? 58 : 0

  const H = 415 + concernLines.length * 26 + descLines.length * 18 + qLines.length * 21 + safetyH

  const canvas = document.createElement('canvas')
  canvas.width = W * scale
  canvas.height = H * scale
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.scale(scale, scale)

  ctx.fillStyle = '#059669'
  ctx.beginPath()
  ctx.roundRect(0, 0, W, H, 28)
  ctx.fill()

  // Urgency top stripe
  ctx.fillStyle = urgency.accentHex
  ctx.beginPath()
  ctx.roundRect(0, 0, W, 38, [28, 28, 0, 0])
  ctx.fill()
  ctx.fillStyle = urgency.level === 'Moderate' ? ink : '#FFFFFF'
  ctx.font = `800 11px ${mono}`
  ctx.fillText(urgency.label, 24, 24)
  ctx.textAlign = 'right'
  ctx.fillText(data.passId, W - 24, 24)
  ctx.textAlign = 'left'

  // Header
  ctx.fillStyle = ivory
  ctx.font = `800 20px ${font}`
  ctx.fillText('PediTalk Checkup Pass', 24, 68)
  ctx.textAlign = 'right'
  ctx.font = `500 11px ${mono}`
  ctx.globalAlpha = 0.85
  ctx.fillText([data.date, data.time].filter(Boolean).join(' · '), W - 24, 67)
  ctx.globalAlpha = 1
  ctx.textAlign = 'left'

  let y = 92
  // Patient box
  ctx.fillStyle = 'rgba(250,248,245,0.14)'
  ctx.beginPath()
  ctx.roundRect(24, y, W - 48, 46, 12)
  ctx.fill()
  ctx.fillStyle = ivory
  ctx.font = `700 15px ${font}`
  const patientParts = [data.patientName || 'Patient', data.age ? `Age ${data.age}` : null, data.weight || null]
    .filter(Boolean)
    .join(' · ')
  ctx.fillText(patientParts, 36, y + 20)
  ctx.font = `600 11px ${font}`
  ctx.globalAlpha = 0.85
  ctx.fillText(data.relationship || 'Self / Teen', 36, y + 36)
  ctx.globalAlpha = 1
  y += 66

  const label = (text: string, x: number, ly: number) => {
    ctx.fillStyle = ivory
    ctx.globalAlpha = 0.75
    ctx.font = `700 10px ${mono}`
    ctx.fillText(text.toUpperCase(), x, ly)
    ctx.globalAlpha = 1
  }

  label('Presenting concerns', 24, y)
  ctx.fillStyle = ivory
  ctx.font = `700 22px ${font}`
  concernLines.forEach((l, i) => ctx.fillText(l, 24, y + 24 + i * 26))
  y += 24 + concernLines.length * 26

  if (descLines.length) {
    label('What happened', 24, y)
    ctx.font = `500 13px ${font}`
    descLines.forEach((l, i) => ctx.fillText(l, 24, y + 18 + i * 18))
    y += descLines.length * 18 + 28
  }

  label('Duration & course', 24, y)
  ctx.font = `600 14px ${font}`
  ctx.fillText(`${data.duration}${data.course ? ` · ${data.course}` : ''}`, 24, y + 19)
  y += 38

  if (hasSafety) {
    ctx.fillStyle = 'rgba(17,24,39,0.22)'
    ctx.beginPath()
    ctx.roundRect(24, y, W - 48, 44, 12)
    ctx.fill()
    ctx.fillStyle = ivory
    ctx.font = `600 11px ${font}`
    const safetyLine = [
      data.temperature ? `Temp: ${data.temperature}` : null,
      data.allergies ? `Allergies: ${data.allergies}` : null,
      data.medsTried ? `Meds: ${data.medsTried}` : null,
    ]
      .filter(Boolean)
      .join('  ·  ')
    ctx.fillText(safetyLine.slice(0, 62), 36, y + 26)
    y += 58
  }

  // Divider
  ctx.fillStyle = ivory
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
  y += 26

  label('Priority question for the doctor', 24, y)
  ctx.font = `600 15px ${font}`
  const boxH = qLines.length * 21 + 22
  ctx.fillStyle = '#F97316'
  ctx.beginPath()
  ctx.roundRect(24, y + 10, W - 48, boxH, 14)
  ctx.fill()
  ctx.fillStyle = ink
  qLines.forEach((l, i) => ctx.fillText(l, 38, y + 34 + i * 21))

  const qrBoxY = H - 134
  ctx.fillStyle = ivory
  ctx.beginPath()
  ctx.roundRect(24, qrBoxY, W - 48, 110, 16)
  ctx.fill()

  const qrImage = await loadQrImage(data.passId)
  if (qrImage) ctx.drawImage(qrImage, 36, qrBoxY + 12, 86, 86)

  ctx.fillStyle = ink
  ctx.font = `700 10px ${mono}`
  ctx.fillText('SCAN FOR FULL CLINICAL', 138, qrBoxY + 46)
  ctx.fillText('SUMMARY & PRINT VIEW', 138, qrBoxY + 62)
  ctx.fillStyle = '#5B6170'
  ctx.font = `500 11px ${font}`
  ctx.fillText('Opens standalone doctor report.', 138, qrBoxY + 84)

  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'))
  if (!blob) return
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `peditalk-pass-${data.passId}.png`
  a.click()
  URL.revokeObjectURL(url)
}
