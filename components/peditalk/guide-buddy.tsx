'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, MessageCircleQuestion, Pause, Play, Volume2, X } from 'lucide-react'
import { useV3Settings } from '@/lib/v3-settings'
import { useLang } from '@/lib/i18n'

type GuideStep = { en: string; es: string }

const STEPS: GuideStep[] = [
  {
    en: 'Welcome to PediTalk CareSuite. I am your Guide Buddy. I explain each part in short captions.',
    es: 'Bienvenido a PediTalk CareSuite. Soy tu guía. Explico cada parte con textos cortos.',
  },
  {
    en: 'Start with Visit Notes. Pick symptoms, add clinical context, and write your top question.',
    es: 'Empieza con Notas de visita. Elige síntomas, agrega contexto clínico y escribe tu pregunta principal.',
  },
  {
    en: 'Use the Specialty Directory to pick a hospital department or build your own department.',
    es: 'Usa el Directorio de especialidades para elegir un departamento o crear el tuyo.',
  },
  {
    en: 'Simple view shows plain labels. Clinician view shows clinical labels and dosing detail.',
    es: 'La vista simple muestra etiquetas claras. La vista clínica muestra etiquetas clínicas y dosis.',
  },
  {
    en: 'Print the one-page sheet, share a clean link, or save the pass in your wallet on this device.',
    es: 'Imprime la hoja de una página, comparte un enlace limpio o guarda el pase en tu billetera.',
  },
]

/** Opt-in corner guide. Uses speechSynthesis when available, with captions always on. */
export function GuideBuddy() {
  const { settings } = useV3Settings()
  const { lang } = useLang()
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [speaking, setSpeaking] = useState(false)
  const [voiceReady, setVoiceReady] = useState(false)
  const supportedRef = useRef(false)

  const enabled = settings.guideBuddy
  const current = STEPS[step]
  const caption = useMemo(() => (lang === 'es' ? current.es : current.en), [current, lang])

  useEffect(() => {
    supportedRef.current =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined'
    setVoiceReady(supportedRef.current)
    return () => {
      if (supportedRef.current) window.speechSynthesis.cancel()
    }
  }, [])

  // Speak the current caption when voice is on.
  useEffect(() => {
    if (!enabled || !open || !speaking) return
    if (!supportedRef.current) return
    const synth = window.speechSynthesis
    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(caption)
    utterance.lang = lang === 'es' ? 'es-ES' : 'en-US'
    utterance.rate = 0.95
    utterance.pitch = 1
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    synth.speak(utterance)
    return () => {
      synth.cancel()
    }
  }, [enabled, open, speaking, step, lang, caption])

  // Stop speaking when Guide Buddy is turned off.
  useEffect(() => {
    if (!enabled) {
      setOpen(false)
      setSpeaking(false)
      if (supportedRef.current) window.speechSynthesis.cancel()
    }
  }, [enabled])

  if (!enabled) return null

  const isLast = step === STEPS.length - 1

  const go = (next: number) => {
    setStep(Math.max(0, Math.min(STEPS.length - 1, next)))
    if (supportedRef.current) window.speechSynthesis.cancel()
  }

  return (
    <div className="fixed bottom-24 right-4 z-40 flex flex-col items-end gap-2 lg:bottom-6 lg:right-6">
      <AnimatePresence>
        {open && (
          <motion.div
            key="guide-panel"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            role="dialog"
            aria-label={lang === 'es' ? 'Guía de PediTalk' : 'PediTalk Guide Buddy'}
            className="w-[min(21rem,calc(100vw-2rem))] rounded-[1.5rem] border border-border bg-card p-4 shadow-2xl shadow-foreground/20"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-primary">
                <MessageCircleQuestion className="size-3.5" aria-hidden="true" />
                {lang === 'es' ? `Paso ${step + 1} de ${STEPS.length}` : `Step ${step + 1} of ${STEPS.length}`}
              </p>
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  setSpeaking(false)
                  if (supportedRef.current) window.speechSynthesis.cancel()
                }}
                aria-label={lang === 'es' ? 'Cerrar guía' : 'Close guide'}
                className="flex size-7 items-center justify-center rounded-full bg-secondary"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </div>

            <p
              aria-live="polite"
              className="mt-2.5 rounded-xl bg-secondary/50 px-3 py-2.5 text-sm font-semibold leading-relaxed"
            >
              {caption}
            </p>

            {!voiceReady && (
              <p className="mt-2 text-[11px] font-medium text-muted-foreground">
                {lang === 'es'
                  ? 'La voz no está disponible en este navegador. Los textos siguen activos.'
                  : 'Voice is not available in this browser. Captions are still on.'}
              </p>
            )}

            <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
              {STEPS.map((_, index) => (
                <span
                  key={index}
                  className={
                    index === step ? 'h-1.5 w-5 rounded-full bg-primary transition-all' : 'h-1.5 w-1.5 rounded-full bg-border'
                  }
                />
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setSpeaking((value) => !value)}
                aria-pressed={speaking}
                disabled={!voiceReady}
                className="flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-bold disabled:opacity-40"
              >
                {speaking ? (
                  <Pause className="size-3.5" aria-hidden="true" />
                ) : (
                  <Volume2 className="size-3.5" aria-hidden="true" />
                )}
                {speaking
                  ? lang === 'es'
                    ? 'Pausar'
                    : 'Pause voice'
                  : lang === 'es'
                    ? 'Escuchar'
                    : 'Read aloud'}
              </button>
              <div className="flex items-center gap-1.5">
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => go(step - 1)}
                    className="h-9 rounded-full border border-border bg-background px-3 text-xs font-bold"
                  >
                    {lang === 'es' ? 'Atrás' : 'Back'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (isLast) {
                      setSpeaking(false)
                      setOpen(false)
                      if (supportedRef.current) window.speechSynthesis.cancel()
                    } else {
                      go(step + 1)
                    }
                  }}
                  className="flex h-9 items-center gap-1 rounded-full bg-foreground px-3.5 text-xs font-bold text-background"
                >
                  {isLast ? (lang === 'es' ? 'Listo' : 'Done') : lang === 'es' ? 'Siguiente' : 'Next'}
                  {!isLast && <ArrowRight className="size-3.5" aria-hidden="true" />}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={lang === 'es' ? 'Abrir guía' : 'Open Guide Buddy'}
        className="flex h-12 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-bold shadow-xl shadow-foreground/10"
      >
        {open ? (
          <X className="size-4 text-primary" aria-hidden="true" />
        ) : (
          <Play className="size-4 text-primary" aria-hidden="true" />
        )}
        {lang === 'es' ? 'Guía' : 'Guide'}
      </motion.button>
    </div>
  )
}
