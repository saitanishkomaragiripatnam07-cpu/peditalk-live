'use client'

import { useState } from 'react'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { PassCard } from './pass-card'
import { useAppNav } from './navigation-context'
import { SAMPLE_PASS as sample, makeSamplePass } from '@/lib/sample-pass'
import { useLang, b } from '@/lib/i18n'

export function Hero() {
  const { navigate, importToPass } = useAppNav()
  const { lang } = useLang()
  const [sampleOn, setSampleOn] = useState(false)

  const loadSample = () => {
    setSampleOn(true)
    importToPass({ fullPass: makeSamplePass(), step: 3, sourcePassId: undefined })
    window.setTimeout(() => setSampleOn(false), 1600)
  }

  return (
    <section className="border-b border-border bg-white">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-4 lg:grid-cols-[1.1fr_0.9fr] lg:items-start lg:gap-12 lg:py-6">
        <div className="flex flex-col items-start gap-4">
          <h1 className="text-balance text-4xl font-extrabold leading-tight tracking-tight text-foreground sm:text-5xl">
            {b(lang, 'Visit prep, made clear.', 'La visita, con claridad.')}
          </h1>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-[#F8FAFC] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-primary">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            {b(lang, 'Structured pediatric intake', 'Registro pediátrico estructurado')}
          </span>
          <p className="max-w-lg text-pretty text-base leading-relaxed text-[#475569]">
            {b(
              lang,
              'Build a structured intake with triage screening, SBAR/SOAP notes, symptom trajectory, and a printable handoff for your child’s clinician.',
              'Crea un registro estructurado con tamizaje, notas SBAR/SOAP, trayectoria de síntomas y una hoja imprimible para el clínico de tu hijo.',
            )}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('pass')}
              className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-bold text-primary-foreground hover:bg-[#115E59]"
            >
              {b(lang, 'Start Check-In', 'Iniciar registro')}
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={loadSample}
              aria-pressed={sampleOn}
              className="inline-flex h-11 items-center rounded-md border border-border bg-white px-5 text-sm font-bold text-foreground hover:border-primary hover:text-primary"
            >
              {sampleOn
                ? b(lang, 'Opening sample…', 'Abriendo ejemplo…')
                : b(lang, 'Try Sample', 'Probar ejemplo')}
            </button>
          </div>
          <dl className="mt-2 grid w-full max-w-md grid-cols-3 divide-x divide-border border border-border bg-[#F8FAFC]">
            <div className="px-3 py-2.5">
              <dt className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Triage</dt>
              <dd className="text-xs font-bold text-foreground">Routine · Urgent · ER</dd>
            </div>
            <div className="px-3 py-2.5">
              <dt className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Notes</dt>
              <dd className="text-xs font-bold text-foreground">SBAR + SOAP</dd>
            </div>
            <div className="px-3 py-2.5">
              <dt className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Output</dt>
              <dd className="text-xs font-bold text-foreground">Print-ready</dd>
            </div>
          </dl>
        </div>

        <div id="tour-pass" className="flex w-full justify-center">
          <PassCard data={sample} compact />
        </div>
      </div>
    </section>
  )
}
