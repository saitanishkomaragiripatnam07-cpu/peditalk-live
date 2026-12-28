'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type ToolTab = {
  id: string
  label: string
  content: ReactNode
}

/** Flat tab strip used to tuck deep clinical drawers into one panel. */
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
      <div
        className="no-print flex flex-wrap items-center gap-x-1 gap-y-0 border-b border-[#E2E8F0] bg-[#F8FAFC] px-2 pt-2"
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
                'border-b-2 px-3 py-2 text-xs font-bold transition-colors duration-150 ease-out',
                selected
                  ? 'border-[#0F766E] text-[#0F766E]'
                  : 'border-transparent text-[#475569] hover:text-[#0F172A]',
              )}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
      <div
        id={`tool-tab-${active.id}`}
        role="tabpanel"
        aria-labelledby={`tool-tab-btn-${active.id}`}
        className="p-3 sm:p-4"
      >
        {active.content}
      </div>
    </section>
  )
}
