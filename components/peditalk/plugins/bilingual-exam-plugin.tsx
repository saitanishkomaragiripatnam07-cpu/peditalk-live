'use client'

import { useState } from 'react'
import { Languages } from 'lucide-react'
import { getAllConcerns, hasHighRiskFlag } from '@/lib/pass-types'
import type { PassData } from '@/lib/pass-types'
import { UI, translateKnown, translateText, type Language } from '@/lib/spanish'
import { cn } from '@/lib/utils'
import { PluginHeader, PluginShell } from './plugin-primitives'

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

function BigCell({ label, value, tone = 'default' }: { label: string; value: string; tone?: 'default' | 'danger' }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#475569]">{label}</p>
      <p
        className={cn(
          'mt-1.5 text-lg font-extrabold leading-tight tabular-nums sm:text-xl',
          tone === 'danger' ? 'text-[#B91C1C]' : 'text-[#0F172A]',
        )}
      >
        {value}
      </p>
    </div>
  )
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

  const toggle = (
    <div
      className="no-print flex items-center overflow-hidden rounded-md border border-[#E2E8F0] bg-white text-sm font-bold"
      role="group"
      aria-label={label('Panel language', 'Idioma del panel')}
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={!es}
        className={cn('px-4 py-2', !es ? 'bg-[#0F766E] text-white' : 'text-[#475569] hover:text-[#0F172A]')}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('es')}
        aria-pressed={es}
        className={cn('border-l border-[#E2E8F0] px-4 py-2', es ? 'bg-[#0F766E] text-white' : 'text-[#475569] hover:text-[#0F172A]')}
      >
        ES
      </button>
    </div>
  )

  return (
    <PluginShell
      label="Bilingual exam-room panel"
      className={cn('print-avoid-break', className)}
    >
      <div lang={lang}>
        <PluginHeader
          icon={<Languages className="size-5" />}
          title={label('Bilingual Exam-Room Panel', 'Panel bilingüe para el consultorio')}
          subtitle={label('EN | ES · live label and instruction swap', 'EN | ES · cambio en vivo de etiquetas e indicaciones')}
          right={toggle}
        />

        {es && (
          <p className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3 text-xs font-semibold text-[#475569] sm:px-6">
            {ui.translatedNote}
          </p>
        )}

        <div className="flex flex-col divide-y divide-[#E2E8F0]">
          <div className="px-5 py-5 sm:px-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
              {label('Presenting concerns', 'Motivos de consulta')}
            </p>
            <p className="mt-1.5 text-lg font-bold leading-snug tracking-tight text-[#0F172A]">
              {concerns.map(tr).join(' · ') || label('Checkup concern', 'Consulta general')}
            </p>
            <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#475569]">
              {data.description ? tt(data.description) : label('No narrative provided.', 'No se proporcionó descripción.')}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 px-5 py-5 sm:grid-cols-4 sm:px-6">
            <BigCell label={ui.age} value={data.age || label('Not given', 'No indicada')} />
            <BigCell label={label('Weight', 'Peso')} value={data.weight || label('Not given', 'No indicado')} />
            <BigCell label={ui.duration} value={tr(data.duration) || ui.notSpecified} />
            <BigCell label={ui.pattern} value={data.course ? tr(data.course) : ui.notSpecified} />
            <BigCell
              label={ui.allergy}
              value={data.allergies ? tt(data.allergies) : label('None reported', 'Ninguna reportada')}
              tone={data.allergies ? 'danger' : 'default'}
            />
            <BigCell label={label('Temperature', 'Temperatura')} value={data.temperature || ui.notSpecified} />
            <div className="col-span-2 min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#475569]">
                {label('Priority question', 'Pregunta prioritaria')}
              </p>
              <p className="mt-1.5 text-lg font-bold leading-snug text-[#0F172A]">{tt(data.question)}</p>
            </div>
          </dl>

          <div
            role="note"
            className={cn(
              'px-5 py-5 sm:px-6',
              flagged ? 'bg-[#FEF2F2] text-[#7F1D1D]' : 'bg-white text-[#0F172A]',
            )}
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.12em]">{ui.redFlagsAtHome}</p>
            <p className="mt-1.5 text-sm font-semibold leading-relaxed">{ui.redFlagInstruction}</p>
            {data.redFlags && data.redFlags.length > 0 && (
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold">
                {data.redFlags.map((flag) => (
                  <li key={flag}>• {tr(flag)}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="px-5 py-5 sm:px-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
              {label('Caregiver instructions', 'Indicaciones para el cuidador')}
            </p>
            <ul className="mt-2 flex flex-col gap-2 text-sm font-medium leading-relaxed text-[#0F172A]">
              {CAREGIVER_INSTRUCTIONS[lang].map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </PluginShell>
  )
}
