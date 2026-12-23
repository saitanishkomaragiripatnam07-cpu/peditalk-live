import { NextResponse } from 'next/server'
import { clampTtlHours, createHandoff, handoffPersistenceLabel } from '@/lib/handoff-store'
import type { HandoffPayload } from '@/lib/handoff'

export const runtime = 'nodejs'

function validPayload(value: unknown): value is HandoffPayload {
  if (!value || typeof value !== 'object') return false
  const v = value as Record<string, unknown>
  return (
    typeof v.passId === 'string' &&
    typeof v.patientName === 'string' &&
    typeof v.sbar === 'object' &&
    v.sbar !== null &&
    Array.isArray(v.concerns) &&
    Array.isArray(v.redFlags)
  )
}

function sanitizePhotos(payload: HandoffPayload): HandoffPayload {
  // Photos are only stored when the parent explicitly included them, capped at 3.
  const photos = Array.isArray(payload.photos) ? payload.photos.slice(0, 3) : []
  return {
    ...payload,
    photos: photos
      .filter((p) => p && typeof p.dataUrl === 'string' && p.dataUrl.startsWith('data:image/'))
      .map((p) => ({
        label: String(p.label ?? 'Photo').slice(0, 60),
        note: String(p.note ?? '').slice(0, 140),
        takenAt: String(p.takenAt ?? '').slice(0, 40),
        dataUrl: p.dataUrl,
      })),
  }
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 })
  }
  const record = body as { payload?: unknown; ttlHours?: unknown }
  if (!validPayload(record.payload)) {
    return NextResponse.json({ error: 'A valid pass payload is required.' }, { status: 400 })
  }
  const ttlHours = clampTtlHours(Number(record.ttlHours))
  try {
    const created = await createHandoff(sanitizePhotos(record.payload), ttlHours)
    return NextResponse.json({ ...created, storage: handoffPersistenceLabel() }, { status: 201 })
  } catch {
    return NextResponse.json(
      { error: 'Handoff storage is not available right now. Try again, or print the pass instead.' },
      { status: 503 },
    )
  }
}
