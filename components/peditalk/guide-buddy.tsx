'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { b, useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type GuideStep = { en: string; es: string }

const STEPS: GuideStep[] = [
  { en: 'Welcome. Tap Hear Guide to listen.', es: 'Bienvenido. Toca Escuchar guía.' },
  { en: 'Start Check-In builds your visit pass.', es: 'Iniciar registro crea tu pase de visita.' },
  { en: 'Pick a specialty or add your own.', es: 'Elige una especialidad o agrega la tuya.' },
  { en: 'Tabs keep your draft when you switch.', es: 'Las pestañas guardan tu borrador.' },
  { en: 'Print the pass or save it to your wallet.', es: 'Imprime el pase o guárdalo en tu billetera.' },
]

/** Small corner bubble. One-tap Hear Guide, Mute, and a live 1-line caption. */
export function GuideBuddy() {
  const { lang } = useLang()
  const [step, setStep] = useState(0)
  const [speaking, setSpeaking] = useState(false)
  const [voiceReady, setVoiceReady] = useState(false)
  const supportedRef = useRef(false)
  const speakingRef = useRef(false)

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

  useEffect(() => {
    speakingRef.current = speaking
  }, [speaking])

  // Speak the current caption and advance when the voice finishes.
  useEffect(() => {
    if (!speaking || !supportedRef.current) return
    const synth = window.speechSynthesis
    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(caption)
    utterance.lang = lang === 'es' ? 'es-ES' : 'en-US'
    utterance.rate = 0.95
    utterance.onend = () => {
      if (speakingRef.current) {
        setStep((value) => (value + 1) % STEPS.length)
      } else {
        setSpeaking(false)
      }
    }
    utterance.onerror = () => setSpeaking(false)
    synth.speak(utterance)
    return () => {
      synth.cancel()
    }
  }, [speaking, step, lang, caption])

  const toggleVoice = () => {
    if (!supportedRef.current) return
    if (speaking) {
      setSpeaking(false)
      window.speechSynthesis.cancel()
    } else {
      setSpeaking(true)
    }
  }

  const mute = () => {
    setSpeaking(false)
    if (supportedRef.current) window.speechSynthesis.cancel()
  }

  return (
    <div className="fixed bottom-24 right-3 z-40 lg:bottom-6 lg:right-6">
      <div className="flex max-w-[min(22rem,calc(100vw-1.5rem))] items-center gap-1.5 rounded-full border border-border bg-card/95 py-1.5 pl-3.5 pr-1.5 shadow-xl shadow-foreground/10 backdrop-blur">
        <p aria-live="polite" className="min-w-0 flex-1 truncate text-xs font-semibold">
          {voiceReady ? caption : b(lang, 'Captions on. Voice not available here.', 'Textos activos. Voz no disponible.')}
        </p>
        <button
          type="button"
          onClick={toggleVoice}
          disabled={!voiceReady}
          aria-pressed={speaking}
          title={b(lang, 'Hear Guide', 'Escuchar guía')}
          className={cn(
            'flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 text-[11px] font-bold transition-colors disabled:opacity-40',
            speaking
              ? 'bg-primary text-primary-foreground'
              : 'bg-foreground text-background hover:bg-foreground/90',
          )}
        >
          <Volume2 className="size-3.5" aria-hidden="true" />
          {b(lang, 'Hear Guide', 'Escuchar')}
        </button>
        <button
          type="button"
          onClick={mute}
          aria-pressed={!speaking}
          title={b(lang, 'Mute', 'Silenciar')}
          className="flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-border bg-background px-2.5 text-[11px] font-bold hover:bg-secondary"
        >
          <VolumeX className="size-3.5" aria-hidden="true" />
          {b(lang, 'Mute', 'Silencio')}
        </button>
      </div>
    </div>
  )
}
