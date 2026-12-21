import type { PassData } from '@/components/peditalk/pass-card'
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
    data.relationship ? `(${data.relationship})` : null,
  ]
    .filter(Boolean)
    .join(', ')
  const urgency = data.severity ? getUrgencyMeta(data.severity).label : null
  const stamp = [data.date, data.time].filter(Boolean).join(' · ')
  return [
    `PediTalk Checkup Pass — ${stamp}`,
    ...(who ? [`Patient: ${who}`] : []),
    `Primary Issue: ${data.concern}`,
    ...(data.description ? [`What happened: ${data.description}`] : []),
    `How long: ${data.duration}`,
    ...(urgency ? [`Urgency / Impact: ${urgency}`] : []),
    `Priority Question: ${data.question}`,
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
  const W = 420
  const font = getComputedStyle(document.body).fontFamily
  const mono = 'ui-monospace, monospace'
  const ivory = '#FAF8F5'
  const ink = '#111827'
  const urgency = getUrgencyMeta(data.severity)

  const measure = document.createElement('canvas').getContext('2d')
  if (!measure) return
  measure.font = `700 28px ${font}`
  const concernLines = wrap(measure, data.concern, W - 56)
  measure.font = `500 14px ${font}`
  const descLines = data.description ? wrap(measure, data.description, W - 56).slice(0, 4) : []
  measure.font = `600 15px ${font}`
  const qLines = wrap(measure, data.question, W - 88).slice(0, 3)

  const hasPatient = Boolean(data.patientName || data.age)
  const patientBlock = hasPatient ? 52 : 0
  const descBlock = descLines.length ? descLines.length * 19 + 28 : 0
  const H = 370 + patientBlock + concernLines.length * 32 + descBlock + qLines.length * 21

  const canvas = document.createElement('canvas')
  canvas.width = W * scale
  canvas.height = H * scale
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.scale(scale, scale)

  ctx.fillStyle = ivory
  ctx.fillRect(0, 0, W, H)

  ctx.fillStyle = '#059669'
  ctx.beginPath()
  ctx.roundRect(0, 0, W, H, 28)
  ctx.fill()

  // Header
  ctx.fillStyle = ivory
  ctx.font = `700 22px ${font}`
  ctx.fillText('PediTalk', 28, 44)
  ctx.textAlign = 'right'
  ctx.font = `600 10px ${font}`
  ctx.globalAlpha = 0.8
  ctx.fillText('CHECKUP PASS', W - 28, 36)
  ctx.globalAlpha = 1
  ctx.font = `500 11px ${mono}`
  ctx.fillText([data.date, data.time].filter(Boolean).join(' · '), W - 28, 52)
  ctx.textAlign = 'left'

  const label = (text: string, x: number, y: number) => {
    ctx.globalAlpha = 0.78
    ctx.font = `600 10px ${font}`
    ctx.fillText(text.toUpperCase(), x, y)
    ctx.globalAlpha = 1
  }

  let y = 84

  if (hasPatient) {
    ctx.fillStyle = 'rgba(250,248,245,0.14)'
    ctx.beginPath()
    ctx.roundRect(28, y - 16, W - 56, 46, 12)
    ctx.fill()
    ctx.fillStyle = ivory
    ctx.font = `700 16px ${font}`
    const nameLine = [data.patientName || 'Patient', data.age ? `Age ${data.age}` : null].filter(Boolean).join(' · ')
    ctx.fillText(nameLine, 40, y + 6)
    ctx.font = `600 11px ${font}`
    ctx.globalAlpha = 0.85
    ctx.fillText(data.relationship || 'Self / Teen', 40, y + 22)
    ctx.globalAlpha = 1
    y += patientBlock + 10
  }

  // Primary issue + urgency pill
  label('Primary issue', 28, y)
  const pillText = data.severity ? urgency.label.toUpperCase() : 'LOW · 3/10'
  ctx.font = `700 10px ${mono}`
  const pillW = ctx.measureText(pillText).width + 18
  ctx.fillStyle = urgency.accentHex
  ctx.beginPath()
  ctx.roundRect(W - 28 - pillW, y - 12, pillW, 20, 10)
  ctx.fill()
  ctx.fillStyle = data.severity && data.severity >= 4 && data.severity <= 7 ? ink : ivory
  ctx.textAlign = 'center'
  ctx.fillText(pillText, W - 28 - pillW / 2, y + 2)
  ctx.textAlign = 'left'

  ctx.fillStyle = ivory
  ctx.font = `700 28px ${font}`
  concernLines.forEach((l, i) => ctx.fillText(l, 28, y + 32 + i * 32))
  y += 32 + concernLines.length * 32

  if (descLines.length) {
    label('What happened', 28, y)
    ctx.font = `500 14px ${font}`
    descLines.forEach((l, i) => ctx.fillText(l, 28, y + 20 + i * 19))
    y += descLines.length * 19 + 34
  } else {
    y += 8
  }

  label('How long', 28, y)
  ctx.textAlign = 'right'
  label('Pass ID', W - 28, y)
  ctx.font = `600 15px ${mono}`
  ctx.fillText(data.passId, W - 28, y + 22)
  ctx.textAlign = 'left'
  ctx.font = `600 15px ${font}`
  ctx.fillText(data.duration, 28, y + 22)

  y += 48
  ctx.fillStyle = ivory
  ctx.beginPath()
  ctx.arc(0, y, 12, 0, Math.PI * 2)
  ctx.arc(W, y, 12, 0, Math.PI * 2)
  ctx.fill()
  ctx.setLineDash([6, 6])
  ctx.strokeStyle = 'rgba(250,248,245,0.35)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(20, y)
  ctx.lineTo(W - 20, y)
  ctx.stroke()
  ctx.setLineDash([])

  y += 30
  label('Priority question for the doctor', 28, y)
  ctx.font = `600 15px ${font}`
  const boxH = qLines.length * 21 + 24
  ctx.fillStyle = '#F97316'
  ctx.beginPath()
  ctx.roundRect(28, y + 10, W - 56, boxH, 16)
  ctx.fill()
  ctx.fillStyle = ink
  qLines.forEach((l, i) => ctx.fillText(l, 44, y + 36 + i * 21))

  const qrBoxY = H - 148
  ctx.fillStyle = ivory
  ctx.beginPath()
  ctx.roundRect(28, qrBoxY, W - 56, 120, 16)
  ctx.fill()

  const qrImage = await loadQrImage(data.passId)
  if (qrImage) ctx.drawImage(qrImage, 42, qrBoxY + 14, 92, 92)

  ctx.fillStyle = ink
  ctx.font = `600 11px ${mono}`
  ctx.fillText('SCAN FOR CLINICAL', 150, qrBoxY + 50)
  ctx.fillText('SUMMARY PAGE', 150, qrBoxY + 67)
  ctx.fillStyle = '#5B6170'
  ctx.font = `500 12px ${font}`
  ctx.fillText('Standalone read-only view.', 150, qrBoxY + 90)

  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'))
  if (!blob) return
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `peditalk-pass-${data.passId}.png`
  a.click()
  URL.revokeObjectURL(url)
}
