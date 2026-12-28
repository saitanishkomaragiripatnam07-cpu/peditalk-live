'use client'

import { useState } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { PassCard } from './pass-card'
import { ScenarioSwitcher } from './scenario-switcher'
import { useAppNav } from './navigation-context'
import { SCENARIOS, makeScenarioPass, type Scenario } from '@/lib/scenarios'
import { useLang, b } from '@/lib/i18n'

const WORKFLOW_STEPS = [
  { n: '01', title: 'Log symptoms once', body: 'Parent-friendly intake with triage screening.' },
  { n: '02', title: 'Get clinical notes', body: 'Live SBAR, SOAP, vitals strip & trajectory.' },
  { n: '03', title: 'Hand off or print', body: 'One-click link, clinic sheet & school draft.' },
]

export function Hero() {
  const { navigate, importToPass } = useAppNav()
  const { lang } = useLang()
  const [scenario, setScenario] = useState<Scenario>(SCENARIOS[0])
  const [sampleOn, setSampleOn] = useState(false)
  const [activeId, setActiveId] = useState(SCENARIOS[0].id)

  const selectScenario = (next: Scenario) => {
    setScenario(next)
    setActiveId(next.id)
  }

  const openScenario = (next: Scenario) => {
    selectScenario(next)
    setSampleOn(true)
    importToPass({ fullPass: makeScenarioPass(next.id), step: 3, sourcePassId: undefined })
    window.setTimeout(() => setSampleOn(false), 1600)
  }

  return (
    <section className="border-b border-border bg-white">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-start lg:gap-12 lg:py-8">
        <div className="flex flex-col items-start gap-4">
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            {b(lang, 'Structured pediatric intake', 'Registro pediátrico estructurado')}
          </p>
          <h1 className="text-balance text-4xl font-extrabold leading-tight tracking-tight text-foreground sm:text-5xl">
            {b(lang, 'Visit prep, made clear.', 'La visita, con claridad.')}
          </h1>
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
              className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-bold text-primary-foreground transition-colors duration-150 ease-out hover:bg-[#115E59]"
            >
              {b(lang, 'Start Check-In', 'Iniciar registro')}
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => openScenario(scenario)}
              aria-pressed={sampleOn}
              className="inline-flex h-11 items-center rounded-md border border-border bg-white px-5 text-sm font-bold text-foreground transition-colors duration-150 ease-out hover:border-primary hover:text-primary"
            >
              {sampleOn
                ? b(lang, 'Opening pass…', 'Abriendo pase…')
                : b(lang, 'Open This Pass', 'Abrir este pase')}
            </button>
          </div>

          <ScenarioSwitcher activeId={activeId} onSelect={selectScenario} className="mt-1" />

          <ol className="grid w-full grid-cols-1 gap-0 border-t border-[#F1F5F9] pt-3 sm:grid-cols-3 sm:divide-x sm:divide-[#F1F5F9]">
            {WORKFLOW_STEPS.map((item, index) => (
              <li key={item.n} className={index === 0 ? 'pb-2 sm:pb-0 sm:pr-3' : 'pb-2 sm:px-3 sm:pb-0'}>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-primary">{item.n}</p>
                <p className="text-xs font-bold text-foreground">{item.title}</p>
                <p className="text-[11px] font-medium leading-snug text-[#475569]">{item.body}</p>
              </li>
            ))}
          </ol>
        </div>

        <div
          id="tour-pass"
          className="flex w-full justify-center rounded-lg bg-[#F8FAFC] p-3 sm:p-5"
        >
          <motion.div
            key={scenario.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="flex w-full justify-center"
          >
            <PassCard data={scenario.pass} compact showClinical />
          </motion.div>
        </div>
      </div>
    </section>
  )
}
