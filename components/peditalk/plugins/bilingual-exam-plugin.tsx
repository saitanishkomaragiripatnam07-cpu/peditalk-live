'use client'

import { useState } from 'react'
import { Languages } from 'lucide-react'
import { getAllConcerns, hasHighRiskFlag } from '@/lib/pass-types'
import type { PassData } from '@/lib/pass-types'
import { UI, translateKnown, translateText, type Language } from '@/lib/spanish'
import { cn } from '@/lib/utils'

const CAREGIVER_INSTRUCTIONS: Record<Language, string[]> = {
  en: [
    'Give only the medicines written on the visit plan. Confirm every dose with the pharmacist or pediatrician.',
    'Offer small, frequent fluids. Call the clinic if the child stops drinking or makes much less urine.',
    'Go to the ER or call 911 for trouble breathing, blue lips, a seizure, fainting, or a child who is hard to wake.',
    'Bring this summary and the medication list to every visit and follow-up call.',
  ],
  es: [
    'Dé solo los medicamentos escritos en el plan de la visita. Confirme cada dosis con el farmacéutico o el pediatra.',
    'Ofrezca líquidos en sorbos pequeños y frecuentes. Llame a la clínica si el niño deja de beber o orina mucho menos.',
    'Vaya a urgencias o llame al 911 si hay dificultad para respirar, labios azules, convulsión, desmayo o el niño es difícil de despertar.',
    'Traiga este resumen y la lista de medicamentos a cada visita y llamada de seguimiento.',
  ],
}

/**
 * Bilingual exam-room plug-in (EN | ES).
 * Swaps clinical labels, red flags, and caregiver instructions in place.
 */
export function BilingualExamPlugin({
  data,
  defaultLang = 'en',
  className,
}: {
  data: PassData
  defaultLang?: Language
  className?: string
}) {
  const [lang, setLang] = useState<Language>(defaultLang)
  const es = lang === 'es'
  const ui = UI[lang]
  const tr = (value: string) => (es ? translateKnown(value) : value)
  const tt = (value?: string) => (es ? translateText(value) : value ?? '')
  const concerns = getAllConcerns(data)
  const flagged = hasHighRiskFlag(data.redFlags)

  const label = (en: string, spanish: string) => (es ? spanish : en)

  return (
    <section
      aria-label="Bilingual exam-room panel"
      lang={lang}
      className={cn('print-avoid-break overflow-hidden rounded-md border border-[#E2E8F0] bg-white', className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#0F172A]">
            <Languages className="size-4 text-[#0F766E]" aria-hidden="true" />
            {label('Bilingual Exam-Room Panel', 'Panel bilingüe para el consultorio')}
          </h3>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#475569]">
            {label('EN | ES · live label and instruction swap', 'EN | ES · cambio en vivo de etiquetas e indicaciones')}
          </p>
        </div>
        <div
          className="no-print flex items-center overflow-hidden rounded-md border border-[#E2E8F0] bg-white text-xs font-bold"
          role="group"
          aria-label={label('Panel language', 'Idioma del panel')}
        >
          <button
            type="button"
            onClick={() => setLang('en')}
            aria-pressed={!es}
            className={cn('px-3 py-1.5', !es ? 'bg-[#0F766E] text-white' : 'text-[#475569] hover:text-[#0F172A]')}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang('es')}
            aria-pressed={es}
            className={cn('border-l border-[#E2E8F0] px-3 py-1.5', es ? 'bg-[#0F766E] text-white' : 'text-[#475569] hover:text-[#0F172A]')}
          >
            ES
          </button>
        </div>
      </div>

      {es && (
        <p className="border-b border-[#F1F5F9] px-4 py-1.5 text-[10.5px] font-semibold text-[#475569]">
          {ui.translatedNote}
        </p>
      )}

      <div className="flex flex-col divide-y divide-[#F1F5F9]">
        <div className="px-4 py-3">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
            {label('Presenting concerns', 'Motivos de consulta')}
          </p>
          <p className="mt-1 text-sm font-bold leading-snug text-[#0F172A]">
            {concerns.map(tr).join(' · ') || label('Checkup concern', 'Consulta general')}
          </p>
          <p className="mt-0.5 text-xs font-medium leading-relaxed text-[#475569]">
            {data.description ? tt(data.description) : label('No narrative provided.', 'No se proporcionó descripción.')}
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 px-4 py-3 text-xs sm:grid-cols-4">
          <div>
            <dt className="font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#475569]">{ui.age}</dt>
            <dd className="mt-0.5 font-bold text-[#0F172A]">{data.age || label('Not given', 'No indicada')}</dd>
          </div>
          <div>
            <dt className="font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#475569]">
              {label('Weight', 'Peso')}
            </dt>
            <dd className="mt-0.5 font-bold text-[#0F172A]">{data.weight || label('Not given', 'No indicado')}</dd>
          </div>
          <div>
            <dt className="font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#475569]">{ui.duration}</dt>
            <dd className="mt-0.5 font-bold text-[#0F172A]">{tr(data.duration) || ui.notSpecified}</dd>
          </div>
          <div>
            <dt className="font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#475569]">{ui.pattern}</dt>
            <dd className="mt-0.5 font-bold text-[#0F172A]">{data.course ? tr(data.course) : ui.notSpecified}</dd>
          </div>
          <div>
            <dt className="font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#475569]">{ui.allergy}</dt>
            <dd className="mt-0.5 font-bold text-[#0F172A]">
              {data.allergies ? tt(data.allergies) : label('None reported', 'Ninguna reportada')}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#475569]">
              {label('Temperature', 'Temperatura')}
            </dt>
            <dd className="mt-0.5 font-bold tabular-nums text-[#0F172A]">{data.temperature || ui.notSpecified}</dd>
          </div>
          <div className="col-span-2">
            <dt className="font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#475569]">
              {label('Priority question', 'Pregunta prioritaria')}
            </dt>
            <dd className="mt-0.5 font-bold leading-snug text-[#0F172A]">{tt(data.question)}</dd>
          </div>
        </dl>

        <div
          role="note"
          className={cn(
            'px-4 py-3',
            flagged ? 'bg-[#FEF2F2] text-[#7F1D1D]' : 'bg-white text-[#0F172A]',
          )}
        >
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em]">
            {ui.redFlagsAtHome}
          </p>
          <p className="mt-1 text-xs font-semibold leading-relaxed">{ui.redFlagInstruction}</p>
          {data.redFlags && data.redFlags.length > 0 && (
            <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-bold">
              {data.redFlags.map((flag) => (
                <li key={flag}>• {tr(flag)}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="px-4 py-3">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#0F766E]">
            {label('Caregiver instructions', 'Indicaciones para el cuidador')}
          </p>
          <ul className="mt-1.5 flex flex-col gap-1 text-xs font-medium leading-relaxed text-[#0F172A]">
            {CAREGIVER_INSTRUCTIONS[lang].map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
