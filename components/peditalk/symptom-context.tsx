'use client'

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { buildBrief, type VisitBrief } from '@/lib/symptom-match'
import { ScanOverlay } from './scan-overlay'

type SymptomState = {
  brief: VisitBrief | null
  scanning: boolean
  submit: (text: string) => void
  clear: () => void
}

const SymptomContext = createContext<SymptomState | null>(null)

export function SymptomProvider({ children }: { children: React.ReactNode }) {
  const [brief, setBrief] = useState<VisitBrief | null>(null)
  const [pending, setPending] = useState<VisitBrief | null>(null)
  const nonce = useRef(0)
  const pendingRef = useRef<VisitBrief | null>(null)

  const submit = useCallback((text: string) => {
    if (!text.trim()) return
    nonce.current += 1
    const next = buildBrief(text, nonce.current)
    pendingRef.current = next
    setPending(next)
  }, [])

  const finish = useCallback(() => {
    const next = pendingRef.current
    pendingRef.current = null
    if (next) setBrief(next)
    setPending(null)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const clear = useCallback(() => setBrief(null), [])

  const value = useMemo(
    () => ({ brief, scanning: pending !== null, submit, clear }),
    [brief, pending, submit, clear],
  )

  return (
    <SymptomContext.Provider value={value}>
      <div data-symptom={brief?.topic.id ?? 'none'}>{children}</div>
      <ScanOverlay brief={pending} onDone={finish} />
    </SymptomContext.Provider>
  )
}

export function useSymptom() {
  const ctx = useContext(SymptomContext)
  if (!ctx) throw new Error('useSymptom must be used inside SymptomProvider')
  return ctx
}
