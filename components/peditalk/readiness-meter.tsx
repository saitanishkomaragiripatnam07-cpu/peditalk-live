'use client'

import { Check } from 'lucide-react'
import { getIntakeReadiness, type ReadinessItemId } from '@/lib/clinical'
import type { PassData } from '@/lib/pass-types'
import { cn } from '@/lib/utils'

export function ReadinessMeter({
  data,
  onJump,
  className,
}: {
  data: Partial<PassData>
  onJump?: (id: ReadinessItemId) => void
  className?: string
}) {
  const items = getIntakeReadiness(data)
  const done = items.filter((item) => item.complete).length
  const pct = Math.round((done / items.length) * 100)

  return (
    <section
      className={cn('print-avoid-break w-full rounded-md border border-border bg-white px-4 py-3', className)}
      aria-label="Visit readiness meter"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-[#0F172A]">
          Visit readiness · <span className="tabular-nums">{done}/{items.length}</span> complete
        </p>
        <p className="no-print font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#475569]">
          {done === items.length ? 'Ready for the exam room' : 'Tap a missing item to complete it'}
        </p>
      </div>
      <div className="mt-2 flex gap-1" aria-hidden="true">
        {items.map((item) => (
          <span
            key={item.id}
            className={cn(
              'h-1.5 flex-1 rounded-sm transition-colors duration-200 ease-out',
              item.complete ? 'bg-[#0F766E]' : 'bg-[#E2E8F0]',
            )}
          />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {items.map((item) => {
          const content = (
            <>
              <span
                className={cn(
                  'flex size-3.5 shrink-0 items-center justify-center rounded-sm border',
                  item.complete
                    ? 'border-[#0F766E] bg-[#0F766E] text-white'
                    : 'border-[#CBD5E1] bg-white text-transparent',
                )}
                aria-hidden="true"
              >
                <Check className="size-2.5" />
              </span>
              <span className={item.complete ? 'text-[#0F172A]' : 'text-[#475569]'}>{item.label}</span>
            </>
          )
          return onJump && !item.complete ? (
            <button
              key={item.id}
              type="button"
              onClick={() => onJump(item.id)}
              className="inline-flex items-center gap-1.5 rounded border border-[#FCD34D] bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-bold transition-colors duration-150 ease-out hover:border-[#0F766E] hover:bg-[#F0FDFA]"
            >
              {content}
              <span className="font-mono text-[9px] uppercase tracking-wider text-[#92400E]">Add</span>
            </button>
          ) : (
            <span
              key={item.id}
              className="inline-flex items-center gap-1.5 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-semibold"
            >
              {content}
            </span>
          )
        })}
      </div>
      <p className="mt-1 text-[10px] font-medium text-[#475569]">
        Intake {pct}% complete · helps the exam room start without repeating questions.
      </p>
    </section>
  )
}
