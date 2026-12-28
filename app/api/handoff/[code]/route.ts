import { NextResponse } from 'next/server'
import { getHandoff, revokeHandoff } from '@/lib/handoff-store'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(_request: Request, context: { params: Promise<{ code: string }> }) {
  const { code } = await context.params
  const record = await getHandoff(code)
  if (!record) {
    return NextResponse.json({ error: 'expired_or_missing' }, { status: 404, headers: { 'Cache-Control': 'no-store' } })
  }
  return NextResponse.json(
    { code: record.code, createdAt: record.createdAt, expiresAt: record.expiresAt, payload: record.payload },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}

export async function DELETE(request: Request, context: { params: Promise<{ code: string }> }) {
  const { code } = await context.params
  const token = new URL(request.url).searchParams.get('token') ?? request.headers.get('x-revoke-token') ?? ''
  const result = await revokeHandoff(code, token)
  if (result === 'revoked') return NextResponse.json({ ok: true })
  if (result === 'forbidden') return NextResponse.json({ error: 'Invalid revoke token.' }, { status: 403 })
  return NextResponse.json({ error: 'Handoff not found.' }, { status: 404 })
}
