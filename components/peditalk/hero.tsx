'use client'

import { useRef, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { PassCard } from './pass-card'
import { ScenarioSwitcher } from './scenario-switcher'
import { ClinicalTransition } from './clinical-transition'
import { ProfileGate } from './profile-gate'
import { useAppNav } from './navigation-context'
import { SCENARIOS, makeScenarioPass, type Scenario } from '@/lib/scenarios'
import {
  profileWeightForPass,
  relationshipForRole,
  useActiveProfile,
  type FamilyProfile,
  type SubjectRole,
} from '@/lib/family-profiles'
import { parseWeight } from '@/lib/clinical'
import type { PassData } from '@/lib/pass-types'
import { useLang, b } from '@/lib/i18n'

const WORKFLOW_STEPS = [
  { n: '01', title: 'Log symptoms once', body: 'Parent-friendly intake with triage screening.' },
  { n: '02', title: 'Get clinical notes', body: 'Live SBAR, SOAP, vitals strip & trajectory.' },
  { n: '03', title: 'Hand off or print', body: 'One-click link, clinic sheet & school draft.' },
]

export function Hero() {
  const { navigate, importToPass } = useAppNav()
  const { lang } = useLang()
  const { activeProfile, setActiveId: setActiveProfileId } = useActiveProfile()
  const [scenario, setScenario] = useState<Scenario>(SCENARIOS[0])
  const [activeScenarioId, setActiveScenarioId] = useState(SCENARIOS[0].id)
  const [gateMode, setGateMode] = useState<'start' | 'scenario' | null>(null)
  const [transition, setTransition] = useState<{ title: string; steps: string[] } | null>(null)
  const pendingAction = useRef<(() => void) | null>(null)

  const selectScenario = (next: Scenario) => {
    setScenario(next)
    setActiveScenarioId(next.id)
  }

  const runTransition = (title: string, steps: string[], action: () => void) => {
    pendingAction.current = action
    setTransition({ title, steps })
  }

  const finishTransition = () => {
    const action = pendingAction.current
    pendingAction.current = null
    setTransition(null)
    action?.()
  }

  const openScenarioWithProfile = (next: Scenario, family: FamilyProfile) => {
    const base = makeScenarioPass(next.id)
    const merged: PassData = {
      ...base,
      patientName: family.name,
      age: family.age || base.age,
      weight: profileWeightForPass(family) || base.weight,
      relationship: relationshipForRole(family.role),
      allergies: family.allergies || base.allergies,
      conditions: family.conditions || base.conditions,
      profileId: family.id,
      subjectRole: family.role,
      dob: family.dob || undefined,
      submittedBy: family.submittedBy,
      consentNote: family.consentNote,
      activeMeds: family.activeMeds || undefined,
      pharmacy: family.pharmacy || undefined,
      pediatrician: family.pediatrician || undefined,
    }
    importToPass({ fullPass: merged, step: 3, sourcePassId: undefined })
  }

  const handleConfirm = (family: FamilyProfile) => {
    const mode = gateMode
    setGateMode(null)
    setActiveProfileId(family.id)
    if (mode === 'start') {
      runTransition('Opening check-in', ['Loading profile baseline', 'Applying role & consent', 'Preparing intake'], () => {
        navigate('pass')
      })
      return
    }
    const target = scenario
    runTransition('Opening handoff pass', ['Applying confirmed profile', 'Checking red flags', 'Formatting SBAR/SOAP'], () => {
      openScenarioWithProfile(target, family)
    })
  }

  const gateInitialDraft =
    gateMode === 'scenario'
      ? {
          name: scenario.pass.patientName || '',
          age: scenario.pass.age || '',
          role: (scenario.pass.relationship === 'Self / Teen' ? 'teen' : 'child') as SubjectRole,
          weightLbs: String(parseWeight(scenario.pass.weight).lbs ?? ''),
        }
      : null

  return (
    <section className="border-b border-[#E2E8F0] bg-white">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-8 lg:min-h-[calc(100vh-3.5rem)] lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12 lg:py-10">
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
              'Build a structured intake with profile ownership, triage screening, SBAR/SOAP notes, symptom trajectory, and a printable handoff for your child’s clinician.',
              'Crea un registro estructurado con perfil, tamizaje, notas SBAR/SOAP, trayectoria de síntomas y una hoja imprimible para el clínico de tu hijo.',
            )}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setGateMode('start')}
              className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-bold text-primary-foreground transition-colors duration-150 ease-out hover:bg-[#115E59]"
            >
              {b(lang, 'Start Check-In', 'Iniciar registro')}
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setGateMode('scenario')}
              className="inline-flex h-11 items-center rounded-md border border-border bg-white px-5 text-sm font-bold text-foreground transition-colors duration-150 ease-out hover:border-primary hover:text-primary"
            >
              {b(lang, 'Open This Pass', 'Abrir este pase')}
            </button>
          </div>
          <p className="text-[11px] font-semibold text-[#475569]">
            {activeProfile
              ? `Active profile: ${activeProfile.name} · ${activeProfile.submittedBy}. Confirm or switch before opening a pass.`
              : 'A profile and relationship confirmation is required before opening a pass.'}
          </p>

          <ScenarioSwitcher activeId={activeScenarioId} onSelect={selectScenario} className="mt-1" />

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
          className="flex w-full justify-center rounded-lg bg-[#F8FAFC] p-3 sm:p-5 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6.5rem)] lg:self-start lg:overflow-y-auto"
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

      <ProfileGate
        open={gateMode !== null}
        onClose={() => setGateMode(null)}
        initialProfile={gateMode === 'start' ? activeProfile : null}
        initialDraft={gateInitialDraft}
        intentLabel={
          gateMode === 'start'
            ? 'Confirm who this check-in is for'
            : 'Confirm who this scenario pass is for'
        }
        confirmLabel={gateMode === 'start' ? 'Confirm & open check-in' : 'Confirm & open pass'}
        onConfirm={handleConfirm}
      />
      <ClinicalTransition
        active={Boolean(transition)}
        title={transition?.title}
        steps={transition?.steps ?? []}
        onDone={finishTransition}
      />
    </section>
  )
}
