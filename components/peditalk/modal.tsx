'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

export function Modal({
  open,
  onClose,
  labelledBy,
  children,
  wide = false,
}: {
  open: boolean
  onClose: () => void
  labelledBy: string
  children: React.ReactNode
  wide?: boolean
}) {
  const [mounted, setMounted] = useState(open)

  useEffect(() => {
    if (open) {
      setMounted(true)
      return
    }
    const id = window.setTimeout(() => setMounted(false), 200)
    return () => window.clearTimeout(id)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  if (!mounted) return null

  return (
    <div
      className={cn(
        'fixed inset-0 z-[80] flex items-end justify-center bg-[#0F172A]/50 p-3 transition-opacity duration-200 ease-out sm:items-center',
        open ? 'opacity-100' : 'pointer-events-none opacity-0',
      )}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        onClick={(event) => event.stopPropagation()}
        className={cn(
          'max-h-[90vh] w-full overflow-y-auto rounded-md border border-border bg-white p-6 transition-all duration-200 ease-out sm:p-8',
          wide ? 'max-w-2xl' : 'max-w-md',
          open ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-2 scale-[0.985] opacity-0',
        )}
      >
        {children}
      </div>
    </div>
  )
}
