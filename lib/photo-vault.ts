'use client'

import { useSyncExternalStore } from 'react'
import { scopedKey, subscribeProfile } from './session'

export type PhotoPin = {
  id: string
  dataUrl: string
  label: string
  note: string
  takenAt: string
  /** Only included in a clinic handoff when the parent explicitly turns this on. */
  shareInHandoff: boolean
}

export const PHOTO_LABELS = [
  'Face / mouth',
  'Throat',
  'Rash — arm',
  'Rash — leg',
  'Rash — torso',
  'Ear',
  'Eye',
  'Hand / wrist',
  'Foot / ankle',
  'Injury site',
  'Medicine label',
  'Other',
]

const ANON_KEY = 'peditalk:photo-vault'
const SUFFIX = 'photo-vault'
const listeners = new Set<() => void>()
let cache: Record<string, PhotoPin[]> | null = null

function key() {
  return scopedKey(ANON_KEY, SUFFIX)
}

function parse(value: unknown): Record<string, PhotoPin[]> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const out: Record<string, PhotoPin[]> = {}
  for (const [passId, list] of Object.entries(value as Record<string, unknown>)) {
    if (!Array.isArray(list)) continue
    out[passId] = list
      .filter((item): item is PhotoPin => {
        if (!item || typeof item !== 'object') return false
        const v = item as Record<string, unknown>
        return (
          typeof v.id === 'string' &&
          typeof v.dataUrl === 'string' &&
          typeof v.label === 'string' &&
          typeof v.takenAt === 'string'
        )
      })
      .map((pin) => ({
        ...pin,
        note: typeof pin.note === 'string' ? pin.note : '',
        shareInHandoff: Boolean(pin.shareInHandoff),
      }))
      .slice(0, 3)
  }
  return out
}

function read(): Record<string, PhotoPin[]> {
  if (cache) return cache
  if (typeof window === 'undefined') return {}
  try {
    cache = parse(JSON.parse(window.localStorage.getItem(key()) ?? 'null'))
  } catch {
    cache = {}
  }
  return cache
}

function write(next: Record<string, PhotoPin[]>) {
  cache = next
  try {
    window.localStorage.setItem(key(), JSON.stringify(next))
  } catch {
    /* Photos stay in memory if storage is full or blocked. */
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (typeof window === 'undefined') return () => listeners.delete(listener)
  const unsub = subscribeProfile(() => {
    cache = null
    listener()
  })
  const onStorage = (event: StorageEvent) => {
    if (event.key === key()) {
      cache = null
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    unsub()
    window.removeEventListener('storage', onStorage)
  }
}

const EMPTY_VAULT: Record<string, PhotoPin[]> = {}

function useVault(): Record<string, PhotoPin[]> {
  return useSyncExternalStore<Record<string, PhotoPin[]>>(subscribe, read, () => EMPTY_VAULT)
}

function makeId() {
  return `PH-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`
}

/** Downscale a photo locally before saving so it fits in localStorage. */
export function compressPhoto(file: File, maxSize = 720, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read this photo.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Could not open this photo.'))
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(img.width * scale))
        canvas.height = Math.max(1, Math.round(img.height * scale))
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Could not process this photo.'))
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

export function usePhotoVault(passId: string) {
  const all = useVault()
  const photos = all[passId] ?? []

  const setForPass = (next: PhotoPin[]) => {
    const current = read()
    write({ ...current, [passId]: next.slice(0, 3) })
  }

  return {
    photos,
    canAdd: photos.length < 3,
    add(dataUrl: string, label: string) {
      const current = read()[passId] ?? []
      if (current.length >= 3) return false
      const pin: PhotoPin = {
        id: makeId(),
        dataUrl,
        label,
        note: '',
        takenAt: new Date().toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
        }),
        shareInHandoff: false,
      }
      setForPass([...current, pin])
      return true
    },
    update(id: string, patch: Partial<Pick<PhotoPin, 'label' | 'note' | 'shareInHandoff'>>) {
      const current = read()[passId] ?? []
      setForPass(current.map((pin) => (pin.id === id ? { ...pin, ...patch } : pin)))
    },
    remove(id: string) {
      const current = read()[passId] ?? []
      setForPass(current.filter((pin) => pin.id !== id))
    },
    clear() {
      const current = { ...read() }
      delete current[passId]
      write(current)
    },
  }
}

/** Photos for a pass that the parent explicitly marked to share in a handoff. */
export function getShareablePhotos(passId: string): PhotoPin[] {
  return (read()[passId] ?? []).filter((pin) => pin.shareInHandoff).slice(0, 3)
}
