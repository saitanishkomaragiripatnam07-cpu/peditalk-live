import type { HandoffPayload } from './handoff'

export type StoredHandoff = {
  code: string
  revokeToken: string
  createdAt: number
  expiresAt: number
  payload: HandoffPayload
}

const PREFIX = 'peditalk:handoff:'
const MAX_TTL_MS = 4 * 60 * 60 * 1000
const MIN_TTL_MS = 30 * 60 * 1000

const UPSTASH_URL = (process.env.UPSTASH_REDIS_REST_URL ?? '').replace(/\/$/, '')
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN ?? ''

function redisConfigured() {
  return Boolean(UPSTASH_URL && UPSTASH_TOKEN)
}

declare global {
  // eslint-disable-next-line no-var
  var __peditalkHandoffs: Map<string, StoredHandoff> | undefined
}

function memoryStore() {
  if (!globalThis.__peditalkHandoffs) globalThis.__peditalkHandoffs = new Map<string, StoredHandoff>()
  return globalThis.__peditalkHandoffs
}

async function redisCommand(command: (string | number)[]): Promise<unknown> {
  const response = await fetch(UPSTASH_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${UPSTASH_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
    cache: 'no-store',
  })
  if (!response.ok) throw new Error('Handoff store unavailable')
  const data = (await response.json()) as { result?: unknown }
  return data.result
}

function makeCode() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const bytes = new Uint8Array(8)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => chars[b % chars.length]).join('')
}

function makeToken() {
  const bytes = new Uint8Array(18)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

export function clampTtlHours(input: unknown): number {
  const n = typeof input === 'number' && Number.isFinite(input) ? input : 3
  return Math.min(4, Math.max(2, Math.round(n)))
}

export async function createHandoff(payload: HandoffPayload, ttlHours: number) {
  const hours = clampTtlHours(ttlHours)
  const code = makeCode()
  const revokeToken = makeToken()
  const now = Date.now()
  const record: StoredHandoff = {
    code,
    revokeToken,
    createdAt: now,
    expiresAt: now + Math.min(MAX_TTL_MS, Math.max(MIN_TTL_MS, hours * 60 * 60 * 1000)),
    payload,
  }
  if (redisConfigured()) {
    const key = `${PREFIX}${code}`
    const ttlMs = record.expiresAt - now
    await redisCommand(['SET', key, JSON.stringify(record), 'PX', ttlMs])
  } else {
    // Local/dev fallback: in-memory only, cleared on restart and never durable.
    memoryStore().set(code, record)
  }
  return { code, revokeToken, expiresAt: record.expiresAt }
}

export async function getHandoff(codeInput: string): Promise<StoredHandoff | null> {
  const code = codeInput.trim().toUpperCase()
  if (!/^[A-Z0-9]{8}$/.test(code)) return null
  let record: StoredHandoff | null = null
  if (redisConfigured()) {
    try {
      const raw = await redisCommand(['GET', `${PREFIX}${code}`])
      record = typeof raw === 'string' ? (JSON.parse(raw) as StoredHandoff) : null
    } catch {
      return null
    }
  } else {
    record = memoryStore().get(code) ?? null
  }
  if (!record) return null
  if (Date.now() > record.expiresAt) {
    await deleteHandoff(code)
    return null
  }
  return record
}

export async function deleteHandoff(codeInput: string) {
  const code = codeInput.trim().toUpperCase()
  if (redisConfigured()) {
    try {
      await redisCommand(['DEL', `${PREFIX}${code}`])
    } catch {
      /* ignore */
    }
  } else {
    memoryStore().delete(code)
  }
}

export async function revokeHandoff(code: string, token: string): Promise<'revoked' | 'forbidden' | 'missing'> {
  const record = await getHandoff(code)
  if (!record) return 'missing'
  if (!token || token !== record.revokeToken) return 'forbidden'
  await deleteHandoff(record.code)
  return 'revoked'
}

export function handoffPersistenceLabel() {
  return redisConfigured() ? 'redis' : 'memory'
}
