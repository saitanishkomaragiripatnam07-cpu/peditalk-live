'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Sparkles, X } from 'lucide-react'
import { useAppNav, type ViewId } from './navigation-context'
import { useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'

const DISMISS_KEY = 'peditalk:tour-dismissed-v2'
const REPLAY_EVENT = 'peditalk:replay-tour'

export const TOUR_STEPS: {
  view: ViewId
  selector: string
  en: { title: string; body: string }
  es: { title: string; body: string }
}[] = [
  {
    view: 'home',
    selector: '#tour-pass',
    en: {
      title: '30-second Checkup Pass',
      body: 'Build a pass in seconds. Tap “Try sample (Maya Patel)” to see a full example right away — no account needed.',
    },
    es: {
      title: 'Pase de consulta en 30 segundos',
      body: 'Crea un pase en segundos. Toca “Probar ejemplo (Maya Patel)” para ver un ejemplo completo sin cuenta.',
    },
  },
  {
    view: 'care',
    selector: '#tour-vitals',
    en: {
      title: 'Vitals & plain-English meaning',
      body: 'Compare readings with AAP-style age ranges, then flip on “Plain English” to learn what each number usually means and what to ask.',
    },
    es: {
      title: 'Signos vitales en lenguaje claro',
      body: 'Compara las lecturas con rangos por edad y activa “Lenguaje claro” para entender qué significa cada número y qué preguntar.',
    },
  },
  {
    view: 'pass',
    selector: '#tour-print',
    en: {
      title: '1-page QR, EN | ES Doctor Mode & desktop handoff',
      body: 'Print a crisp 1-page sheet with a QR code. Use EN | ES exam-room mode, or create an expiring desktop handoff link for clinic staff.',
    },
    es: {
      title: 'Hoja QR de 1 página, modo EN | ES y enlace para la clínica',
      body: 'Imprime una hoja de 1 página con código QR. Usa el modo consultorio EN | ES o crea un enlace temporal para el personal de la clínica.',
    },
  },
  {
    view: 'wallet',
    selector: '#tour-sync',
    en: {
      title: 'Optional account sync',
      body: 'Guest Mode is the default and everything stays on this device. Signing in is optional and merges local passes, profiles, notes, and pinned questions without overwriting existing records.',
    },
    es: {
      title: 'Sincronización opcional',
      body: 'El modo invitado es el predeterminado y todo queda en este dispositivo. Iniciar sesión es opcional y combina pases, perfiles, notas y preguntas sin sobrescribir registros existentes.',
    },
  },
]

type Rect = { top: number; left: number; width: number; height: number }

function measure(selector: string): Rect | null {
  const el = document.querySelector(selector) as HTMLElement | null
  if (!el) return null
  const r = el.getBoundingClientRect()
  if (r.width === 0 || r.height === 0) return null
  return { top: r.top, left: r.left, width: r.width, height: r.height }
}

export function TourOverlay() {
  const { view, navigate } = useAppNav()
  const { lang } = useLang()
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [rect, setRect] = useState<Rect | null>(null)
  const [, setTick] = useState(0)
  const viewRef = useRef(view)
  viewRef.current = view

  const current = TOUR_STEPS[step]
  const copy = current[lang]

  const dismiss = useCallback((remember: boolean) => {
    if (remember) {
      try {
        window.localStorage.setItem(DISMISS_KEY, '1')
      } catch {
        /* ignore */
      }
    }
    setOpen(false)
  }, [])

  const start = useCallback(
    (from = 0) => {
      setStep(from)
      setOpen(true)
    },
    [],
  )

  // First-time auto-start (unless skipped / "don't show again").
  useEffect(() => {
    let dismissed = false
    try {
      dismissed = window.localStorage.getItem(DISMISS_KEY) === '1'
    } catch {
      dismissed = false
    }
    if (dismissed) return
    const id = window.setTimeout(() => setOpen(true), 1100)
    return () => window.clearTimeout(id)
  }, [])

  // Header replay button.
  useEffect(() => {
    const onReplay = () => start(0)
    window.addEventListener(REPLAY_EVENT, onReplay)
    return () => window.removeEventListener(REPLAY_EVENT, onReplay)
  }, [start])

  // Move to the correct view and measure the real DOM target for each step.
  useEffect(() => {
    if (!open) return
    const stepDef = TOUR_STEPS[step]
    if (viewRef.current !== stepDef.view) navigate(stepDef.view)

    let raf = 0
    let tries = 0
    let settle: number | null = null
    let scrolled = false

    const find = () => {
      const el = document.querySelector(stepDef.selector) as HTMLElement | null
      const found = measure(stepDef.selector)
      if (found) {
        setRect(found)
        if (!scrolled) {
          scrolled = true
          const vh = window.innerHeight
          if (found.top < 70 || found.top + found.height > vh - 70) {
            el?.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' })
          }
        }
        return
      }
      tries += 1
      if (tries < 40) raf = window.requestAnimationFrame(find)
    }
    settle = window.setTimeout(() => {
      find()
    }, 180)

    const refresh = () => {
      const found = measure(stepDef.selector)
      if (found) setRect(found)
      setTick((t) => t + 1)
    }
    const interval = window.setInterval(refresh, 300)
    window.addEventListener('resize', refresh)
    window.addEventListener('scroll', refresh, true)

    return () => {
      if (settle) window.clearTimeout(settle)
      window.cancelAnimationFrame(raf)
      window.clearInterval(interval)
      window.removeEventListener('resize', refresh)
      window.removeEventListener('scroll', refresh, true)
    }
  }, [open, step, navigate])

  // Esc closes; arrow keys move between steps.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        dismiss(false)
      } else if (e.key === 'ArrowRight') {
        setStep((s) => (s >= TOUR_STEPS.length - 1 ? s : s + 1))
      } else if (e.key === 'ArrowLeft') {
        setStep((s) => Math.max(0, s - 1))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, dismiss])

  if (!open) return null

  const isLast = step === TOUR_STEPS.length - 1
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200
  const tooltipWidth = Math.min(360, vw - 24)
  const pad = 8

  let tooltipTop = vh / 2 - 110
  let tooltipLeft = vw / 2 - tooltipWidth / 2
  let arrow: { left: number; top: number; rotate: number } | null = null

  if (rect) {
    const below = rect.top + rect.height + 18
    const placeBelow = below + 190 < vh && rect.top + rect.height < vh * 0.72
    tooltipTop = placeBelow ? below : Math.max(16, rect.top - 200)
    tooltipLeft = Math.min(vw - tooltipWidth - 12, Math.max(12, rect.left + rect.width / 2 - tooltipWidth / 2))
    arrow = {
      left: Math.min(vw - 40, Math.max(16, rect.left + rect.width / 2 - 16)),
      top: placeBelow ? rect.top + rect.height + 2 : rect.top - 34,
      rotate: placeBelow ? 90 : -90,
    }
  }

  return (
    <div className="fixed inset-0 z-[200]" role="dialog" aria-modal="true" aria-label={copy.title}>
      {/* Spotlight overlay: dims everything except the real target */}
      {rect ? (
        <div
          className="pointer-events-none absolute rounded-2xl border-4 border-primary transition-all duration-200"
          style={{
            top: rect.top - pad,
            left: rect.left - pad,
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
            boxShadow: '0 0 0 9999px rgba(17,24,39,0.62), 0 0 0 6px rgba(5,150,105,0.18)',
          }}
          aria-hidden="true"
        />
      ) : (
        <div className="absolute inset-0 bg-foreground/60" aria-hidden="true" />
      )}

      {/* Directional SVG arrow from the tooltip toward the target */}
      {rect && arrow && (
        <svg
          className="pointer-events-none absolute z-[2] text-primary"
          width="38"
          height="38"
          viewBox="0 0 38 38"
          fill="none"
          style={{ left: arrow.left, top: arrow.top, transform: `rotate(${arrow.rotate}deg)` }}
          aria-hidden="true"
        >
          <path d="M5 19H30M30 19L22 10M30 19L22 28" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="absolute z-[3] rounded-[1.5rem] border border-border bg-card p-5 shadow-2xl shadow-foreground/30"
          style={{ top: tooltipTop, left: tooltipLeft, width: tooltipWidth }}
        >
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 font-mono text-[10px] font-extrabold uppercase tracking-widest text-primary">
              <Sparkles className="size-3" aria-hidden="true" />
              {lang === 'es' ? `Paso ${step + 1} de ${TOUR_STEPS.length}` : `Step ${step + 1} of ${TOUR_STEPS.length}`}
            </span>
            <button
              type="button"
              onClick={() => dismiss(false)}
              aria-label={lang === 'es' ? 'Cerrar recorrido' : 'Close tour'}
              className="flex size-8 items-center justify-center rounded-full bg-secondary text-foreground"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <h2 className="mt-3 text-lg font-extrabold leading-tight tracking-tight">{copy.title}</h2>
          <p className="mt-1.5 text-pretty text-sm leading-relaxed text-muted-foreground">{copy.body}</p>

          <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
            {TOUR_STEPS.map((_, i) => (
              <span
                key={i}
                className={cn('h-1.5 rounded-full transition-all', i === step ? 'w-6 bg-primary' : 'w-1.5 bg-border')}
              />
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => dismiss(false)}
                className="rounded-full px-2.5 py-1.5 text-xs font-bold text-muted-foreground hover:text-foreground"
              >
                {lang === 'es' ? 'Saltar' : 'Skip'}
              </button>
              <button
                type="button"
                onClick={() => dismiss(true)}
                className="rounded-full px-2.5 py-1.5 text-xs font-bold text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
              >
                {lang === 'es' ? 'No mostrar de nuevo' : "Don't show again"}
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  className="h-9 rounded-full border border-border bg-background px-3 text-xs font-bold"
                >
                  {lang === 'es' ? 'Atrás' : 'Back'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (isLast) dismiss(false)
                  else setStep((s) => s + 1)
                }}
                className="flex h-9 items-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-bold text-background"
              >
                {isLast ? (lang === 'es' ? 'Listo' : 'Got it') : lang === 'es' ? 'Siguiente' : 'Next'}
                {!isLast && <ArrowRight className="size-3.5" aria-hidden="true" />}
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export function replayTour() {
  window.dispatchEvent(new Event(REPLAY_EVENT))
}
