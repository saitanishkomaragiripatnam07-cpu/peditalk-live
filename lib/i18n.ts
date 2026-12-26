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
    pass: 'Visit Notes',
    vault: 'Photo Locker',
    learn: 'Learn',
    care: 'Care Now',
    wallet: 'My Passes',
    home: 'Home',
    tour: 'Replay tour',
    signIn: 'Sign in',
    guest: 'Guest',
    makePass: 'Start Visit Notes',
    plainEnglish: 'Plain English',
    examMode: 'English | Spanish',
    replay: 'Replay tour',
  },
  es: {
    pass: 'Notas de visita',
    vault: 'Fotos',
    learn: 'Aprender',
    care: 'Cuidado',
    wallet: 'Mis pases',
    home: 'Inicio',
    tour: 'Ver recorrido',
    signIn: 'Iniciar sesión',
    guest: 'Invitado',
    makePass: 'Crear notas de visita',
    plainEnglish: 'Lenguaje claro',
    examMode: 'Inglés | Español',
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
