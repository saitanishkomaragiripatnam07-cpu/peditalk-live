'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { AnimatedLogoMark } from './logo'
import type { PassData } from '@/lib/pass-types'

export type ViewId = 'home' | 'pass' | 'guide' | 'vitals' | 'quiz' | 'playbook' | 'saved'

export const viewLabels: Record<ViewId, string> = {
  home: 'Home',
  pass: 'Checkup Pass',
  guide: 'Body & Wellness Guide',
  vitals: 'Vitals & Sleep',
  quiz: 'Case Challenge',
  playbook: 'Visit Playbook',
  saved: 'Saved Passes',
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

const VALID_VIEWS: ViewId[] = ['home', 'pass', 'guide', 'vitals', 'quiz', 'playbook', 'saved']
const TRANSITION_MS = 560
const FADE_MS = 280

function readInitialView(): ViewId {
  if (typeof window === 'undefined') return 'home'
  const hash = window.location.hash.replace('#', '') as ViewId
  return VALID_VIEWS.includes(hash) ? hash : 'home'
}

export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion()
  const [view, setView] = useState<ViewId>('home')
  const [target, setTarget] = useState<ViewId | null>(null)
  const [phase, setPhase] = useState<'idle' | 'in' | 'out'>('idle')
  const [passImport, setPassImport] = useState<PassImport | null>(null)
  const timers = useRef<number[]>([])
  const nonceRef = useRef(0)
  const phaseRef = useRef<'idle' | 'in' | 'out'>('idle')
  const targetRef = useRef<ViewId | null>(null)

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
  }

  useEffect(() => {
    const initial = readInitialView()
    if (initial !== 'home') setView(initial)
    return clearTimers
  }, [])

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])

  useEffect(() => {
    targetRef.current = target
  }, [target])

  const navigate = useCallback(
    (next: ViewId) => {
      if (next === view && phaseRef.current === 'idle') return
      const currentTarget = targetRef.current
      if (phaseRef.current !== 'idle' && currentTarget === next) return
      clearTimers()

      const commit = () => {
        setView(next)
        window.scrollTo({ top: 0, behavior: 'instant' })
        try {
          const url = next === 'home' ? `${window.location.pathname}${window.location.search}` : `#${next}`
          window.history.replaceState(null, '', url)
        } catch {
          /* history can be unavailable in sandboxed frames */
        }
      }

      if (reduce) {
        commit()
        setPhase('idle')
        setTarget(null)
        return
      }

      setTarget(next)
      setPhase('in')
      phaseRef.current = 'in'
      targetRef.current = next

      const t1 = window.setTimeout(() => {
        commit()
        setPhase('out')
        phaseRef.current = 'out'
      }, TRANSITION_MS)
      const t2 = window.setTimeout(() => {
        setPhase('idle')
        phaseRef.current = 'idle'
        setTarget(null)
        targetRef.current = null
      }, TRANSITION_MS + FADE_MS)
      timers.current = [t1, t2]
    },
    [reduce, view],
  )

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
      transitioning: phase !== 'idle',
      navigate,
      passImport,
      importToPass,
      clearImport,
    }),
    [view, target, phase, navigate, passImport, importToPass, clearImport],
  )

  return (
    <NavigationContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {phase !== 'idle' ? (
          <motion.div
            key="view-transition"
            role="status"
            aria-live="polite"
            aria-label={`Opening ${target ? viewLabels[target] : ''}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: phase === 'in' ? 1 : 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: phase === 'in' ? 0.18 : FADE_MS / 1000, ease: 'easeOut' }}
            className="pointer-events-auto fixed inset-0 z-[120] flex flex-col items-center justify-center overflow-hidden"
            style={{
              background: 'linear-gradient(160deg, #EDE6DA 0%, #E5DCCB 55%, #DCD1BC 100%)',
            }}
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(#C9BCA5_1.2px,transparent_1.2px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)]"
              aria-hidden="true"
            />
            <div className="relative flex flex-col items-center gap-4">
              <AnimatedLogoMark className="size-20 drop-shadow-lg drop-shadow-[#111827]/10 sm:size-24" />
              <div className="flex flex-col items-center gap-1 text-center">
                <p className="text-2xl font-extrabold tracking-tight text-[#111827]">
                  Pedi<span className="text-[#059669]">Talk</span>
                </p>
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#5B6170]">
                  {target ? viewLabels[target] : ''}
                </p>
              </div>
              <div className="mt-2 h-1 w-40 overflow-hidden rounded-full bg-[#111827]/10">
                <motion.div
                  className="h-full rounded-full bg-[#059669]"
                  initial={{ width: '0%' }}
                  animate={{ width: phase === 'in' ? '100%' : '100%' }}
                  transition={{ duration: (TRANSITION_MS + 30) / 1000, ease: [0.4, 0, 0.2, 1] }}
                />
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </NavigationContext.Provider>
  )
}

export function useAppNav() {
  const ctx = useContext(NavigationContext)
  if (!ctx) throw new Error('useAppNav must be used inside NavigationProvider')
  return ctx
}
