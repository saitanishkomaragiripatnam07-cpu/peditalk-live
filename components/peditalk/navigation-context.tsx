'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { PassData } from '@/lib/pass-types'

/**
 * Four top-level views:
 *  - pass   : Checkup Pass builder
 *  - learn  : Body Guide + Decoder + Case Quiz
 *  - care   : Vitals & Sleep + Urgent Care
 *  - wallet : Saved Passes + Visit Notes + 15-min Playbook
 *  - home   : landing (reached from the logo, not a top-level tab)
 */
export type ViewId = 'home' | 'pass' | 'vault' | 'learn' | 'care' | 'wallet'

export const viewLabels: Record<ViewId, string> = {
  home: 'Home',
  pass: 'Checkup Pass',
  vault: 'Photo Vault',
  learn: 'Body & Decoder',
  care: 'Vitals & Care',
  wallet: 'Wallet',
}

export type PassImport = {
  nonce: number
  /** Intake step to open (0 patient, 1 symptoms, 2 context, 3 urgency) */
  step?: number
  concernId?: string
  concernLabel?: string
  customSymptoms?: string[]
  description?: string
  question?: string
  extraQuestion?: string
  temperature?: string
  vitals?: string
  redFlags?: string[]
  /** Full pass data for "Duplicate & Update for Follow-Up Visit" */
  fullPass?: PassData
  sourcePassId?: string
}

type NavigationState = {
  view: ViewId
  target: ViewId | null
  transitioning: boolean
  navigate: (view: ViewId) => void
  passImport: PassImport | null
  importToPass: (payload: Omit<PassImport, 'nonce'>, options?: { navigate?: boolean }) => void
  clearImport: (nonce: number) => void
}

const NavigationContext = createContext<NavigationState | null>(null)

const VALID_VIEWS: ViewId[] = ['home', 'pass', 'vault', 'learn', 'care', 'wallet']
const LEGACY: Record<string, ViewId> = {
  photos: 'vault',
  photo: 'vault',
  guide: 'learn',
  quiz: 'learn',
  decoder: 'learn',
  vitals: 'care',
  urgent: 'care',
  playbook: 'wallet',
  saved: 'wallet',
  notes: 'wallet',
}
/** Crisp 150ms crossfade; reduced-motion users get an instant swap. */
export const TRANSITION_MS = 150

function readInitialView(): ViewId {
  if (typeof window === 'undefined') return 'home'
  const hash = window.location.hash.replace('#', '')
  if (VALID_VIEWS.includes(hash as ViewId)) return hash as ViewId
  if (LEGACY[hash]) return LEGACY[hash]
  return 'home'
}

export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<ViewId>('home')
  const [target, setTarget] = useState<ViewId | null>(null)
  const [transitioning, setTransitioning] = useState(false)
  const [passImport, setPassImport] = useState<PassImport | null>(null)
  const timers = useRef<number[]>([])
  const nonceRef = useRef(0)
  const viewRef = useRef<ViewId>('home')

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
  }

  useEffect(() => {
    const initial = readInitialView()
    viewRef.current = initial
    if (initial !== 'home') setView(initial)
    return clearTimers
  }, [])

  useEffect(() => {
    const onHash = () => {
      const next = readInitialView()
      if (next !== viewRef.current) {
        viewRef.current = next
        setView(next)
      }
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const navigate = useCallback((next: ViewId) => {
    if (next === viewRef.current) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    clearTimers()
    viewRef.current = next
    setTarget(next)
    setTransitioning(true)
    setView(next)
    window.scrollTo({ top: 0, behavior: 'instant' })
    try {
      const url = next === 'home' ? `${window.location.pathname}${window.location.search}` : `#${next}`
      window.history.replaceState(null, '', url)
    } catch {
      /* history can be unavailable in sandboxed frames */
    }
    const t = window.setTimeout(() => {
      setTransitioning(false)
      setTarget(null)
    }, TRANSITION_MS)
    timers.current = [t]
  }, [])

  const importToPass = useCallback(
    (payload: Omit<PassImport, 'nonce'>, options?: { navigate?: boolean }) => {
      nonceRef.current += 1
      setPassImport({ ...payload, nonce: nonceRef.current })
      if (options?.navigate !== false) navigate('pass')
    },
    [navigate],
  )

  const clearImport = useCallback((nonce: number) => {
    setPassImport((current) => (current?.nonce === nonce ? null : current))
  }, [])

  const value = useMemo<NavigationState>(
    () => ({
      view,
      target,
      transitioning,
      navigate,
      passImport,
      importToPass,
      clearImport,
    }),
    [view, target, transitioning, navigate, passImport, importToPass, clearImport],
  )

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>
}

export function useAppNav() {
  const ctx = useContext(NavigationContext)
  if (!ctx) throw new Error('useAppNav must be used inside NavigationProvider')
  return ctx
}
