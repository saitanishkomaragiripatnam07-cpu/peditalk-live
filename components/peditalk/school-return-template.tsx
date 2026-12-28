'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { buildSchoolReturnTemplate } from '@/lib/clinical'
import type { PassData } from '@/lib/pass-types'
import { cn } from '@/lib/utils'

/** Editable, copyable, print-ready after-visit / school return draft. */
export function SchoolReturnTemplate({
  data,
  className,
}: {
  data: PassData
  className?: string
}) {
  const [text, setText] = useState(() => buildSchoolReturnTemplate(data))
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text)
      else {
        const area = document.createElement('textarea')
        area.value = text
        area.setAttribute('readonly', '')
        area.style.position = 'absolute'
        area.style.left = '-9999px'
        document.body.appendChild(area)
        area.select()
        document.execCommand('copy')
        document.body.removeChild(area)
      }
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section
      className={cn('print-avoid-break overflow-hidden rounded-md border border-border bg-white', className)}
      aria-label="After-visit school return template"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-[#F8FAFC] px-4 py-2.5">
        <div>
          <h3 className="text-sm font-bold text-foreground">After-Visit / School Return Template</h3>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#475569]">
            Ready to print · edit before sharing with school or work
          </p>
        </div>
        <button
          type="button"
          onClick={copy}
          aria-live="polite"
          className={cn(
            'no-print inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-bold transition-colors duration-200 ease-out',
            copied
              ? 'border-primary bg-[#F0FDFA] text-primary'
              : 'border-border bg-white text-foreground hover:border-primary hover:text-primary',
          )}
        >
          {copied ? <Check className="size-3.5 text-primary" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
          {copied ? 'Template copied' : 'Copy template'}
        </button>
      </div>
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        rows={11}
        aria-label="After-visit school return template text"
        className="block w-full resize-y bg-white px-4 py-3 font-mono text-[11px] leading-relaxed text-[#0F172A] outline-none print:resize-none"
      />
    </section>
  )
}
