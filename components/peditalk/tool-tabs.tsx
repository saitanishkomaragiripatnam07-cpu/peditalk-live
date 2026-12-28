'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type ToolTab = {
  id: string
  label: string
  content: ReactNode
}

/** Prominent tab strip used to tuck deep clinical plug-ins into one clear workspace panel. */
export function ToolTabs({
  tabs,
  defaultId,
  label = 'Clinical tools',
  className,
}: {
  tabs: ToolTab[]
  defaultId?: string
  label?: string
  className?: string
}) {
  const [activeId, setActiveId] = useState(defaultId && tabs.some((tab) => tab.id === defaultId) ? defaultId : tabs[0]?.id ?? '')

  useEffect(() => {
    if (defaultId && tabs.some((tab) => tab.id === defaultId)) setActiveId(defaultId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultId])

  if (tabs.length === 0) return null
  const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0]

  return (
    <section
      aria-label={label}
      className={cn('no-print overflow-hidden rounded-md border border-[#E2E8F0] bg-white', className)}
    >
      <div className="no-print border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 pb-4 pt-5 sm:px-6">
        <h2 className="text-lg font-bold leading-tight tracking-tight text-[#0F172A] sm:text-xl">{label}</h2>
        <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#475569]">
          Select a clinical plug-in
        </p>
        <div
          className="mt-4 flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label={label}
        >
          {tabs.map((tab) => {
            const selected = tab.id === active.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`tool-tab-${tab.id}`}
                id={`tool-tab-btn-${tab.id}`}
                onClick={() => setActiveId(tab.id)}
                className={cn(
                  'inline-flex items-center rounded-md border px-3.5 py-2 text-[13px] font-bold transition-colors duration-150 ease-out',
                  selected
                    ? 'border-[#0F766E] bg-[#0F766E] text-white'
                    : 'border-[#E2E8F0] bg-white text-[#334155] hover:border-[#0F766E] hover:text-[#0F766E]',
                )}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>
      <div
        id={`tool-tab-${active.id}`}
        role="tabpanel"
        aria-labelledby={`tool-tab-btn-${active.id}`}
        className="p-5 sm:p-6"
      >
        {active.content}
      </div>
    </section>
  )
}
