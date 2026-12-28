'use client'

import { useEffect, useState } from 'react'
import { Check, Copy, Download, GraduationCap, Printer } from 'lucide-react'
import { getAllConcerns } from '@/lib/pass-types'
import type { PassData } from '@/lib/pass-types'
import { roleLabel } from '@/lib/family-profiles'
import { cn } from '@/lib/utils'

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
    'inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-2.5 text-[11px] font-bold text-[#0F172A] transition-colors duration-150 ease-out hover:border-[#0F766E] hover:text-[#0F766E]'

  return (
    <section
      aria-label="School or daycare excuse and return draft"
      className={cn('print-avoid-break overflow-hidden rounded-md border border-[#E2E8F0] bg-white', className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#0F172A]">
            <GraduationCap className="size-4 text-[#0F766E]" aria-hidden="true" />
            School / Daycare Excuse &amp; Return Draft
          </h3>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#475569]">
            Tied to {data.patientName || 'profile'} · handoff code {code}
          </p>
        </div>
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
      </div>
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        rows={13}
        aria-label="Editable school or daycare excuse and return note"
        className="block w-full resize-y bg-white px-4 py-3 font-mono text-[11px] leading-relaxed text-[#0F172A] outline-none print:resize-none"
      />
    </section>
  )
}
