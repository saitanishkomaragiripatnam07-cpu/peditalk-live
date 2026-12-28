'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ClinicalTransitionSteps = string[]

/** Default total duration stays inside the 180–320ms clinical window. */
export const CLINICAL_TRANSITION_MS = 260

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Flat clinical transition state with step milestones.
 * No bounce, no playful motion. Instant when reduced motion is requested.
 */
export function ClinicalTransition({
  active,
  steps,
  title = 'Updating clinical context',
  duration = CLINICAL_TRANSITION_MS,
  onDone,
  className,
}: {
  active: boolean
  steps: ClinicalTransitionSteps
  title?: string
  duration?: number
  onDone?: () => void
  className?: string
}) {
  const [stepIndex, setStepIndex] = useState(0)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  useEffect(() => {
    if (!active) {
      setStepIndex(0)
      return
    }
    const total = Math.min(320, Math.max(180, duration))
    const reduced = prefersReducedMotion()
    if (reduced || steps.length === 0) {
      setStepIndex(steps.length)
      const finish = window.setTimeout(() => onDoneRef.current?.(), 0)
      return () => window.clearTimeout(finish)
    }
    const slice = Math.max(40, Math.floor(total / Math.max(1, steps.length)))
    const timers: number[] = []
    setStepIndex(0)
    steps.forEach((_, index) => {
      timers.push(
        window.setTimeout(() => {
          setStepIndex(index + 1)
        }, slice * (index + 1)),
      )
    })
    timers.push(window.setTimeout(() => onDoneRef.current?.(), total))
    return () => timers.forEach((id) => window.clearTimeout(id))
  }, [active, duration, steps])

  if (!active) return null

  const progress = steps.length ? Math.min(100, Math.round((stepIndex / steps.length) * 100)) : 100

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={title}
      className={cn(
        'fixed inset-0 z-[80] flex items-center justify-center bg-white/95 px-4',
        className,
      )}
    >
      <div className="w-full max-w-sm rounded-md border border-[#E2E8F0] bg-white px-5 py-4">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#0F766E]">
          Clinical transition
        </p>
        <p className="mt-0.5 text-sm font-extrabold tracking-tight text-[#0F172A]">{title}</p>
        <div className="mt-3 h-1 w-full overflow-hidden rounded-sm bg-[#E2E8F0]" aria-hidden="true">
          <div
            className="h-full bg-[#0F766E] transition-all duration-200 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <ol className="mt-3 flex flex-col gap-1.5">
          {steps.map((step, index) => {
            const done = index < stepIndex
            const current = index === stepIndex
            return (
              <li key={step} className="flex items-center gap-2 text-xs font-semibold">
                <span
                  className={cn(
                    'flex size-4 shrink-0 items-center justify-center rounded-sm border',
                    done
                      ? 'border-[#0F766E] bg-[#0F766E] text-white'
                      : current
                        ? 'border-[#0F766E] bg-white text-[#0F766E]'
                        : 'border-[#CBD5E1] bg-white text-transparent',
                  )}
                  aria-hidden="true"
                >
                  {done ? (
                    <Check className="size-2.5" />
                  ) : current ? (
                    <LoaderCircle className="size-2.5 animate-spin [animation-duration:0.9s]" />
                  ) : null}
                </span>
                <span className={done || current ? 'text-[#0F172A]' : 'text-[#94A3B8]'}>{step}</span>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
