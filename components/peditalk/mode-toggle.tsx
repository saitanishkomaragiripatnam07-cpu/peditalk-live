'use client'

import { cn } from '@/lib/utils'

export type CareMode = 'parent' | 'clinician'

export function ModeToggle({
  mode,
  onChange,
  className,
}: {
  mode: CareMode
  onChange: (mode: CareMode) => void
  className?: string
}) {
  const options: { id: CareMode; label: string; hint: string }[] = [
    { id: 'parent', label: 'Parent View', hint: 'Plain English + home checklist' },
    { id: 'clinician', label: 'Clinician View', hint: 'SBAR / SOAP + tabular vitals' },
  ]
  return (
    <div
      className={cn('inline-flex rounded-md border border-[#E2E8F0] bg-white p-0.5', className)}
      role="group"
      aria-label="Handoff view mode"
    >
      {options.map((option) => {
        const active = mode === option.id
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            aria-pressed={active}
            title={option.hint}
            className={cn(
              'rounded px-2.5 py-1.5 text-xs font-bold transition-colors duration-150 ease-out',
              active ? 'bg-[#0F766E] text-white' : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
