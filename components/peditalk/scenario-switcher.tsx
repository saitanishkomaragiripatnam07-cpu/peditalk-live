'use client'

import { SCENARIOS, type Scenario } from '@/lib/scenarios'
import { cn } from '@/lib/utils'

export function ScenarioSwitcher({
  activeId,
  onSelect,
  className,
  compact = false,
}: {
  activeId: string
  onSelect: (scenario: Scenario) => void
  className?: string
  compact?: boolean
}) {
  return (
    <div className={cn('flex w-full flex-col gap-1.5', className)}>
      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
        Scenario switcher · see PediTalk live
      </p>
      <div
        className={cn('grid gap-1.5', compact ? 'sm:grid-cols-3' : 'sm:grid-cols-3')}
        role="group"
        aria-label="Clinical scenario switcher"
      >
        {SCENARIOS.map((scenario, index) => {
          const active = scenario.id === activeId
          return (
            <button
              key={scenario.id}
              type="button"
              onClick={() => onSelect(scenario)}
              aria-pressed={active}
              className={cn(
                'flex flex-col items-start gap-0.5 rounded-md border px-2.5 py-2 text-left transition-colors duration-150 ease-out',
                active
                  ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F172A]'
                  : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#94A3B8] hover:text-[#0F172A]',
              )}
            >
              <span className="flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#0F766E]">
                Scenario {index + 1}
              </span>
              <span className="text-xs font-bold leading-snug">{scenario.label}</span>
              <span className="text-[10px] font-semibold leading-snug text-[#475569]">{scenario.tag}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
