'use client'

import { useCallback, useSyncExternalStore } from 'react'

export type Lang = 'en' | 'es'

const KEY = 'peditalk:lang'
const listeners = new Set<() => void>()
let memory: Lang | null = null

function read(): Lang {
  if (typeof window === 'undefined') return 'en'
  if (memory) return memory
  try {
    memory = window.localStorage.getItem(KEY) === 'es' ? 'es' : 'en'
  } catch {
    memory = 'en'
  }
  return memory
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (typeof window !== 'undefined') {
    const onStorage = (event: StorageEvent) => {
      if (event.key === KEY) {
        memory = null
        listener()
      }
    }
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', onStorage)
    }
  }
  return () => listeners.delete(listener)
}

export function setLang(next: Lang) {
  memory = next
  try {
    window.localStorage.setItem(KEY, next)
    document.documentElement.lang = next
  } catch {
    /* storage can be unavailable */
  }
  listeners.forEach((listener) => listener())
}

export function useLang() {
  const lang = useSyncExternalStore(subscribe, read, () => 'en' as Lang)
  const set = useCallback((next: Lang) => setLang(next), [])
  const toggle = useCallback(() => setLang(lang === 'en' ? 'es' : 'en'), [lang])
  return { lang, setLang: set, toggle, isEs: lang === 'es' }
}

export const NAV_COPY: Record<Lang, Record<string, string>> = {
  en: {
    pass: 'Pass',
    vault: 'Photo Vault',
    learn: 'Body & Decoder',
    care: 'Vitals & Care',
    wallet: 'Wallet',
    home: 'Home',
    tour: 'Replay tour',
    signIn: 'Sign in',
    guest: 'Guest',
    makePass: 'Make my pass',
    plainEnglish: 'Plain English',
    examMode: 'Exam-Room Mode',
    replay: 'Replay tour',
  },
  es: {
    pass: 'Pase',
    vault: 'Fotos',
    learn: 'Cuerpo y decodificador',
    care: 'Signos y cuidado',
    wallet: 'Billetera',
    home: 'Inicio',
    tour: 'Ver recorrido',
    signIn: 'Iniciar sesión',
    guest: 'Invitado',
    makePass: 'Crear mi pase',
    plainEnglish: 'Lenguaje claro',
    examMode: 'Modo consultorio',
    replay: 'Ver recorrido',
  },
}

export function copy(lang: Lang, key: string): string {
  return NAV_COPY[lang][key] ?? NAV_COPY.en[key] ?? key
}

/** Inline bilingual string helper. */
export function b(lang: Lang, en: string, es: string) {
  return lang === 'es' ? es : en
}
