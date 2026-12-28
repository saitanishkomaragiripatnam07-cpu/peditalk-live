'use client'

import { useState } from 'react'
import { Check, ClipboardList, Copy, Download, Printer } from 'lucide-react'
import { buildFullIntakeText, buildSbar, buildSoap } from '@/lib/clinical'
import type { PassData } from '@/lib/pass-types'
import { cn } from '@/lib/utils'
import { PluginHeader, PluginShell } from './plugin-primitives'

async function writeClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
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

const SECTION_LABEL = 'text-[10px] font-bold uppercase tracking-[0.12em] text-[#475569]'

/** SBAR / SOAP + EHR clipboard plug-in with copy, download, and print actions. */
export function EhrClipboardPlugin({
  data,
  className,
}: {
  data: PassData
  className?: string
}) {
  const [copied, setCopied] = useState<'sbar' | 'soap' | 'full' | null>(null)
  const sbar = buildSbar(data)
  const soap = buildSoap(data)
  const fullText = buildFullIntakeText(data)

  const copy = async (kind: 'sbar' | 'soap' | 'full', text: string) => {
    try {
      await writeClipboard(text)
      setCopied(kind)
      window.setTimeout(() => setCopied(null), 2000)
    } catch {
      setCopied(null)
    }
  }

  const download = () => {
    const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `peditalk-${(data.passId || 'intake').toLowerCase()}-sbar-soap.txt`
    document.body.appendChild(anchor)
    anchor.click()
    document.body.removeChild(anchor)
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const sbarRows = [
    { key: 'S', label: 'Situation', value: sbar.situation },
    { key: 'B', label: 'Background', value: sbar.background },
    { key: 'A', label: 'Assessment', value: sbar.assessment },
    { key: 'R', label: 'Recommendation', value: sbar.request },
  ]
  const soapRows = [
    { key: 'S', label: 'Subjective', value: soap.subjective },
    { key: 'O', label: 'Objective', value: soap.objective },
    { key: 'A', label: 'Assessment', value: soap.assessment },
    { key: 'P', label: 'Plan', value: soap.plan },
  ]

  const actionClass =
    'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs font-bold text-[#0F172A] transition-colors duration-150 ease-out hover:border-[#0F766E] hover:text-[#0F766E]'

  return (
    <PluginShell label="SBAR and SOAP EHR clipboard" className={cn('print-avoid-break', className)}>
      <PluginHeader
        icon={<ClipboardList className="size-5" />}
        title="SBAR / SOAP + EHR Clipboard"
        subtitle="Live clinical note from profile, symptoms, and vitals"
        right={
          <div className="no-print flex flex-wrap items-center gap-1.5">
            <button type="button" onClick={() => copy('sbar', sbar.full)} aria-live="polite" className={actionClass}>
              {copied === 'sbar' ? <Check className="size-3.5 text-[#0F766E]" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
              {copied === 'sbar' ? 'SBAR copied' : 'Copy SBAR'}
            </button>
            <button type="button" onClick={() => copy('soap', soap.full)} aria-live="polite" className={actionClass}>
              {copied === 'soap' ? <Check className="size-3.5 text-[#0F766E]" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
              {copied === 'soap' ? 'SOAP copied' : 'Copy SOAP'}
            </button>
            <button type="button" onClick={() => copy('full', fullText)} aria-live="polite" className={actionClass}>
              {copied === 'full' ? <Check className="size-3.5 text-[#0F766E]" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
              {copied === 'full' ? 'Intake copied' : 'Copy Full Intake'}
            </button>
            <button type="button" onClick={download} className={actionClass}>
              <Download className="size-3.5" aria-hidden="true" />
              Download
            </button>
            <button type="button" onClick={() => window.print()} className={actionClass}>
              <Printer className="size-3.5" aria-hidden="true" />
              Print Sheet
            </button>
          </div>
        }
      />

      <div className="flex flex-col divide-y divide-[#E2E8F0]">
        <div>
          <div className="flex items-center justify-between gap-2 bg-[#F8FAFC] px-5 py-3 sm:px-6">
            <h4 className="text-base font-extrabold uppercase tracking-[0.1em] text-[#0F766E]">SBAR</h4>
            <p className="font-mono text-[11px] font-semibold tabular-nums text-[#475569]">{data.passId}</p>
          </div>
          <dl className="flex flex-col divide-y divide-[#E2E8F0]">
            {sbarRows.map((row) => (
              <div key={row.key} className="flex items-start gap-4 px-5 py-4 sm:px-6">
                <dt className="flex size-8 shrink-0 items-center justify-center rounded-md bg-[#0F766E] font-mono text-sm font-extrabold text-white">
                  {row.key}
                </dt>
                <div className="min-w-0">
                  <p className={SECTION_LABEL}>{row.label}</p>
                  <dd className="mt-1 text-sm font-medium leading-relaxed text-[#0F172A]">{row.value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 bg-[#F8FAFC] px-5 py-3 sm:px-6">
            <h4 className="text-base font-extrabold uppercase tracking-[0.1em] text-[#0F766E]">SOAP</h4>
            <p className="font-mono text-[11px] font-semibold tabular-nums text-[#475569]">{data.passId}</p>
          </div>
          <dl className="flex flex-col divide-y divide-[#E2E8F0]">
            {soapRows.map((row) => (
              <div key={row.key} className="flex items-start gap-4 px-5 py-4 sm:px-6">
                <dt className="flex size-8 shrink-0 items-center justify-center rounded-md bg-[#0F766E] font-mono text-sm font-extrabold text-white">
                  {row.key}
                </dt>
                <div className="min-w-0">
                  <p className={SECTION_LABEL}>{row.label}</p>
                  <dd className="mt-1 text-sm font-medium leading-relaxed text-[#0F172A]">{row.value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </PluginShell>
  )
}
