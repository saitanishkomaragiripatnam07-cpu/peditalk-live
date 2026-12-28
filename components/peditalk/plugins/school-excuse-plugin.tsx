'use client'

import { useEffect, useState } from 'react'
import { Check, Copy, Download, GraduationCap, Printer } from 'lucide-react'
import { getAllConcerns } from '@/lib/pass-types'
import type { PassData } from '@/lib/pass-types'
import { roleLabel } from '@/lib/family-profiles'
import { cn } from '@/lib/utils'
import { Metric, PluginHeader, PluginShell } from './plugin-primitives'

export function buildSchoolExcuseNote(data: PassData, handoffCode?: string): string {
  const code = handoffCode || data.passId
  const concerns = getAllConcerns(data)
  const visitDate = data.date || '______________________'
  const patient = data.patientName || '______________________'
  return [
    'SCHOOL / DAYCARE EXCUSE & RETURN DRAFT',
    `Handoff code: ${code}`,
    `Visit date: ${visitDate}${data.time ? ` · ${data.time}` : ''}`,
    `Patient: ${patient}${data.age ? ` · Age ${data.age}` : ''}${data.dob ? ` · DOB ${data.dob}` : ''}`,
    `Weight: ${data.weight || '______'}`,
    data.subjectRole ? `Profile role: ${roleLabel(data.subjectRole)}` : null,
    data.submittedBy ? `Submitted by: ${data.submittedBy}` : null,
    data.consentNote ? `Consent / proxy note: ${data.consentNote}` : null,
    data.pediatrician ? `Primary pediatrician: ${data.pediatrician}` : 'Primary pediatrician: ______________________________',
    data.pharmacy ? `Preferred pharmacy: ${data.pharmacy}` : null,
    'Seen at: ______________________________   Provider: ______________________________',
    `Reason for visit: ${concerns.join(', ') || '______________________________'}`,
    `Duration / pattern: ${data.duration || '______'}${data.course ? ` · ${data.course}` : ''}`,
    `Allergies: ${data.allergies || 'None reported'}`,
    `Active medications: ${data.activeMeds || 'None reported'}`,
    'Excused from school / daycare on: ______________________',
    'Return date: ______________________',
    'Return guidance: typically 24 hours fever-free without fever-reducing medicine and able to take part in class.',
    'Activity restrictions: No PE/sports until cleared · No lifting over ______ lb · Other: ______________',
    `Medications / home care: ${data.medsTried || 'Follow the clinician’s written instructions.'}`,
    'Follow-up appointment: ______________________   Clinic phone: ______________________',
    'Provider signature: ______________________________   Date: ______________',
    'Parent / clinic draft only — the treating clinician must complete and sign this form.',
  ]
    .filter((line): line is string => Boolean(line))
    .join('\n')
}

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

/** School / daycare excuse & return draft plug-in tied to the active profile and handoff code. */
export function SchoolExcusePlugin({
  data,
  handoffCode,
  className,
}: {
  data: PassData
  handoffCode?: string
  className?: string
}) {
  const code = handoffCode || data.passId
  const [text, setText] = useState(() => buildSchoolExcuseNote(data, code))
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setText(buildSchoolExcuseNote(data, code))
  }, [data, code])

  const copy = async () => {
    try {
      await writeClipboard(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const download = () => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `peditalk-${(code || 'visit').toLowerCase()}-school-return.txt`
    document.body.appendChild(anchor)
    anchor.click()
    document.body.removeChild(anchor)
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const actionClass =
    'inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs font-bold text-[#0F172A] transition-colors duration-150 ease-out hover:border-[#0F766E] hover:text-[#0F766E]'

  return (
    <PluginShell label="School or daycare excuse and return draft" className={cn('print-avoid-break', className)}>
      <PluginHeader
        icon={<GraduationCap className="size-5" />}
        title="School / Daycare Excuse & Return Draft"
        subtitle={`Tied to ${data.patientName || 'profile'} · handoff code ${code}`}
        right={
          <div className="no-print flex flex-wrap items-center gap-1.5">
            <button type="button" onClick={copy} aria-live="polite" className={actionClass}>
              {copied ? <Check className="size-3.5 text-[#0F766E]" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
              {copied ? 'Note copied' : 'Copy note'}
            </button>
            <button type="button" onClick={download} className={actionClass}>
              <Download className="size-3.5" aria-hidden="true" />
              Download .txt
            </button>
            <button type="button" onClick={() => window.print()} className={actionClass}>
              <Printer className="size-3.5" aria-hidden="true" />
              Print
            </button>
          </div>
        }
      />

      <dl className="grid grid-cols-2 gap-px border-b border-[#E2E8F0] bg-[#E2E8F0] sm:grid-cols-4">
        <div className="bg-white px-5 py-4">
          <Metric label="Patient" value={data.patientName || 'Not given'} />
        </div>
        <div className="bg-white px-5 py-4">
          <Metric label="Age" value={data.age || '—'} />
        </div>
        <div className="bg-white px-5 py-4">
          <Metric label="Weight" value={data.weight || '—'} />
        </div>
        <div className="bg-white px-5 py-4">
          <Metric label="Handoff code" value={code} tone="teal" />
        </div>
      </dl>

      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        rows={13}
        aria-label="Editable school or daycare excuse and return note"
        className="block w-full resize-y bg-white px-5 py-5 font-mono text-xs leading-relaxed text-[#0F172A] outline-none print:resize-none sm:px-6"
      />
    </PluginShell>
  )
}
