'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ClinicalPrintSheet } from './clinical-print-sheet'
import type { PassData } from '@/lib/pass-types'

type PrintContextValue = {
  printPass: (data: PassData) => void
}

const PrintContext = createContext<PrintContextValue>({
  printPass: () => {
    if (typeof window !== 'undefined') window.print()
  },
})

export function PrintProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false)
  const [activePass, setActivePass] = useState<PassData | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  const printPass = useCallback((data: PassData) => {
    setActivePass(data)
    document.body.classList.add('printing-pass')

    const mql = window.matchMedia('print')
    const cleanup = () => {
      document.body.classList.remove('printing-pass')
      window.removeEventListener('afterprint', cleanup)
      mql.removeEventListener('change', onMediaChange)
    }
    const onMediaChange = (event: MediaQueryListEvent) => {
      if (!event.matches) cleanup()
    }

    window.addEventListener('afterprint', cleanup)
    mql.addEventListener('change', onMediaChange)

    // Wait for React to commit the portal sheet and QR SVG before opening print preview
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        window.print()
      }, 60)
    })
  }, [])

  return (
    <PrintContext.Provider value={{ printPass }}>
      {children}
      {mounted &&
        createPortal(
          <div id="peditalk-print-portal" className="print-only-root">
            {activePass ? <ClinicalPrintSheet data={activePass} /> : null}
          </div>,
          document.body,
        )}
    </PrintContext.Provider>
  )
}

export function usePrintPass() {
  return useContext(PrintContext)
}
