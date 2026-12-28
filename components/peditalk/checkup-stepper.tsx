'use client'

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  Camera,
  Check,
  ClipboardList,
  Copy,
  Download,
  ExternalLink,
  GraduationCap,
  HeartHandshake,
  Maximize2,
  Pencil,
  PhoneCall,
  Plus,
  Printer,
  RotateCcw,
  Share2,
  ShieldAlert,
  Siren,
  Stethoscope,
  UserRound,
  X,
} from 'lucide-react'
import { buildShareUrl, getUrgencyMeta, useOrigin } from '@/lib/share-link'
import {
  COURSE_OPTIONS,
  hasHighRiskFlag,
  makePassId,
  RED_FLAG_OPTIONS,
  SYMPTOM_PROMPT_CHIPS,
  VISIT_GOALS,
} from '@/lib/pass-types'
import { concerns, durations, questions } from '@/lib/peditalk-data'
import { useSavedPasses } from '@/lib/saved-passes'
import { useProfile } from '@/lib/session'
import { downloadPassPng, passToPortalText, passToText } from '@/lib/pass-export'
import { evaluateTriage, getDosingReferences, parseWeight, type ReadinessItemId } from '@/lib/clinical'
import {
  profileWeightForPass,
  profileWeightText,
  relationshipForRole,
  useActiveProfile,
  type FamilyProfile,
  type SubjectRole,
} from '@/lib/family-profiles'
import { usePinnedQuestions } from '@/lib/pinned-questions'
import { useAppNav } from './navigation-context'
import { ClinicalTransition } from './clinical-transition'
import { ProfileContextBar } from './profile-context-bar'
import { ProfileGate } from './profile-gate'
import { ToolTabs } from './tool-tabs'
import { PassMetricsStrip } from './plugins/plugin-primitives'
import { TriageRedFlagPlugin } from './plugins/triage-red-flag-plugin'
import { DosingTimerPlugin } from './plugins/dosing-timer-plugin'
import { EhrClipboardPlugin } from './plugins/ehr-clipboard-plugin'
import { TrajectoryPlugin } from './plugins/trajectory-plugin'
import { BilingualExamPlugin } from './plugins/bilingual-exam-plugin'
import { SchoolExcusePlugin } from './plugins/school-excuse-plugin'
import { PassCard, type PassData, type Relationship } from './pass-card'
import { HandoffSharePanel } from './handoff-share-panel'
import { SchoolPassCard } from './school-pass-card'
import { usePrintPass } from './print-provider'
import { Modal } from './modal'
import { ErTriageBanner, FollowUpChecklist } from './clinical-docs'
import { ModeToggle, type CareMode } from './mode-toggle'
import { ReadinessMeter } from './readiness-meter'
import { ScenarioSwitcher } from './scenario-switcher'
import { SCENARIOS, getScenario, makeScenarioPass } from '@/lib/scenarios'
import { cn } from '@/lib/utils'

const spring = { duration: 0.18, ease: 'easeOut' } as const
const relationships: Relationship[] = ['Self / Teen', 'Child', 'Family Member']
const stepLabels = ['Who', 'Symptoms', 'Details', 'Urgency & Ask']

type GateIntent =
  | { kind: 'scenario'; scenarioId: string }
  | { kind: 'generate' }
  | { kind: 'switch' }

type ProfileMeta = {
  profileId?: string
  subjectRole?: SubjectRole
  dob?: string
  submittedBy?: string
  consentNote?: string
  activeMeds?: string
  pharmacy?: string
  pediatrician?: string
}

function defaultRelationshipForRole(role?: string): Relationship {
  if (role === 'parent') return 'Child'
  return 'Self / Teen'
}

export function CheckupStepper() {
  const profile = useProfile()
  const origin = useOrigin()
  const { save, isSaved } = useSavedPasses()
  const { printPass, printSchoolPass } = usePrintPass()
  const { passImport, clearImport, importToPass, navigate } = useAppNav()
  const pinned = usePinnedQuestions()
  const { activeProfile, setActiveId: setActiveProfileId } = useActiveProfile()

  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(1)

  // Step 1: Patient Info
  const [patientName, setPatientName] = useState('')
  const [age, setAge] = useState('')
  const [weight, setWeight] = useState('')
  const [relationship, setRelationship] = useState<Relationship>('Self / Teen')

  // Step 2: Multi-select symptoms + custom unlisted symptoms + narrative
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [customDraft, setCustomDraft] = useState('')
  const [customSymptoms, setCustomSymptoms] = useState<string[]>([])
  const [description, setDescription] = useState('')

  // Step 3: Timeline, Pattern, Triggers/Relievers, Safety Screening, Meds, Temp, Allergies
  const [durationId, setDurationId] = useState<string>('')
  const [course, setCourse] = useState<string>('')
  const [triggers, setTriggers] = useState('')
  const [relievers, setRelievers] = useState('')
  const [redFlags, setRedFlags] = useState<string[]>([])
  const [temperature, setTemperature] = useState('')
  const [medsTried, setMedsTried] = useState('')
  const [allergies, setAllergies] = useState('')
  const [conditions, setConditions] = useState('')

  // Step 4: Urgency, Goal & Questions
  const [severity, setSeverity] = useState<number>(4)
  const [visitGoal, setVisitGoal] = useState<string>('')
  const [question, setQuestion] = useState('')
  const [extraQuestion, setExtraQuestion] = useState('')

  // Generated pass & UI states
  const [pass, setPass] = useState<PassData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [doctorViewOpen, setDoctorViewOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [vitalsNote, setVitalsNote] = useState('')
  const [draftPassId, setDraftPassId] = useState<string | null>(null)
  const [followUpOf, setFollowUpOf] = useState<string | null>(null)
  const [copiedPortal, setCopiedPortal] = useState(false)
  const [triageChoice, setTriageChoice] = useState<'' | '911' | 'nurse' | 'routine'>('')
  const [schoolMode, setSchoolMode] = useState(false)
  const [handoffOpen, setHandoffOpen] = useState(false)
  const [examOpen, setExamOpen] = useState(false)
  const [careMode, setCareMode] = useState<CareMode>('parent')
  const [activeScenario, setActiveScenario] = useState(SCENARIOS[0].id)
  const [profileMeta, setProfileMeta] = useState<ProfileMeta>({})
  const [gateIntent, setGateIntent] = useState<GateIntent | null>(null)
  const [transition, setTransition] = useState<{ title: string; steps: string[]; nonce: number } | null>(null)
  const pendingAction = useRef<(() => void) | null>(null)

  useEffect(() => {
    if (!profile) return
    setPatientName((current) => current || profile.name)
    setRelationship((current) => (current === 'Self / Teen' ? defaultRelationshipForRole(profile.role) : current))
  }, [profile])

  const applyProfileFields = (family: FamilyProfile) => {
    setPatientName(family.name)
    setAge(family.age)
    setWeight(profileWeightForPass(family))
    setAllergies(family.allergies)
    setConditions(family.conditions)
    setRelationship(relationshipForRole(family.role))
    setProfileMeta({
      profileId: family.id,
      subjectRole: family.role,
      dob: family.dob,
      submittedBy: family.submittedBy,
      consentNote: family.consentNote,
      activeMeds: family.activeMeds,
      pharmacy: family.pharmacy,
      pediatrician: family.pediatrician,
    })
  }

  // Keep check-in fields aligned with the confirmed active profile.
  useEffect(() => {
    if (!activeProfile) return
    applyProfileFields(activeProfile)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeProfile?.id])

  // Apply cross-module imports (Body Guide, Vitals, Playbook, Saved follow-up copy)
  useEffect(() => {
    if (!passImport) return
    const imp = passImport
    if (imp.fullPass) {
      const p = imp.fullPass
      const ids = concerns.filter((c) => (p.categories ?? []).includes(c.label)).map((c) => c.id)
      setPatientName(p.patientName || '')
      setAge(p.age || '')
      setWeight(p.weight || '')
      setRelationship(p.relationship || 'Self / Teen')
      setSelectedIds(ids)
      setCustomSymptoms(p.customSymptoms ? [...p.customSymptoms] : [])
      setDescription(p.description || '')
      const dur = durations.find((d) => d.label === p.duration)
      setDurationId(dur?.id || '')
      setCourse(p.course || '')
      setTriggers(p.triggers || '')
      setRelievers(p.relievers || '')
      setRedFlags(p.redFlags ? [...p.redFlags] : [])
      setTemperature(p.temperature || '')
      setMedsTried(p.medsTried || '')
      setAllergies(p.allergies || '')
      setConditions(p.conditions || '')
      setProfileMeta({
        profileId: p.profileId,
        subjectRole: p.subjectRole,
        dob: p.dob,
        submittedBy: p.submittedBy,
        consentNote: p.consentNote,
        activeMeds: p.activeMeds,
        pharmacy: p.pharmacy,
        pediatrician: p.pediatrician,
      })
      setSeverity(typeof p.severity === 'number' ? p.severity : 4)
      setVisitGoal(p.visitGoal || '')
      setQuestion(p.question || '')
      setExtraQuestion(p.extraQuestion || '')
      setVitalsNote(p.vitals || '')
      setDraftPassId(p.passId)
      const matchedScenario = SCENARIOS.find((item) => item.pass.passId === p.passId)
      if (matchedScenario) setActiveScenario(matchedScenario.id)
      setFollowUpOf(imp.sourcePassId || null)
      setPass(null)
      setError(null)
      setTriageChoice('')
      setDirection(1)
      setStep(typeof imp.step === 'number' ? imp.step : 0)
      clearImport(imp.nonce)
      return
    }
    if (imp.concernId) setSelectedIds((prev) => (prev.includes(imp.concernId!) ? prev : [...prev, imp.concernId!]))
    if (imp.customSymptoms?.length) {
      setCustomSymptoms((prev) => {
        const merged = [...prev]
        for (const sym of imp.customSymptoms ?? []) {
          if (!merged.some((s) => s.toLowerCase() === sym.toLowerCase())) merged.push(sym)
        }
        return merged.slice(0, 8)
      })
    }
    if (imp.concernLabel) {
      const label = imp.concernLabel
      setCustomSymptoms((prev) => (prev.some((s) => s.toLowerCase() === label.toLowerCase()) ? prev : [...prev, label]).slice(0, 8))
    }
    if (imp.description) {
      setDescription((prev) => {
        const add = imp.description!.trim()
        if (!add) return prev
        if (prev.toLowerCase().includes(add.toLowerCase())) return prev
        return (prev.trim() ? `${prev.trim()} ${add}` : add).slice(0, 420)
      })
    }
    if (imp.temperature) setTemperature(imp.temperature)
    if (imp.vitals) setVitalsNote(imp.vitals)
    if (imp.redFlags?.length) setRedFlags((prev) => Array.from(new Set([...prev, ...(imp.redFlags ?? [])])))
    if (imp.question) setQuestion((prev) => prev || imp.question!)
    if (imp.extraQuestion) setExtraQuestion(imp.extraQuestion.slice(0, 160))
    if (typeof imp.step === 'number') {
      setDirection(1)
      setStep(imp.step)
    }
    setError(null)
    clearImport(imp.nonce)
  }, [passImport, clearImport])

  const selectedLabels = concerns.filter((c) => selectedIds.includes(c.id)).map((c) => c.label)
  const selectedDuration = durations.find((d) => d.id === durationId)
  const urgency = getUrgencyMeta(severity, redFlags)
  const flagged = hasHighRiskFlag(redFlags)
  const saved = pass ? isSaved(pass.passId) : false
  const shareUrl = pass && origin ? buildShareUrl(pass, origin) : ''
  const totalSelectedSymptoms = selectedLabels.length + customSymptoms.length
  const dosing = getDosingReferences(weight)
  const triage = evaluateTriage({
    symptomIds: selectedIds,
    customSymptoms,
    concernLabels: selectedLabels,
    description,
    durationId,
    course,
    redFlags,
    temperature,
    age,
  })

  const goTo = (nextStep: number) => {
    setError(null)
    setDirection(nextStep > step ? 1 : -1)
    setStep(nextStep)
  }

  const currentScenarioId =
    SCENARIOS.find((item) => item.pass.passId === (pass?.passId ?? draftPassId))?.id ?? activeScenario

  const runTransition = (title: string, steps: string[], action: () => void) => {
    pendingAction.current = action
    setTransition({ title, steps, nonce: Date.now() })
  }

  const finishTransition = () => {
    const action = pendingAction.current
    pendingAction.current = null
    setTransition(null)
    action?.()
  }

  const loadScenarioNow = (id: string, family: FamilyProfile | null) => {
    setActiveScenario(id)
    const base = makeScenarioPass(id)
    const merged: PassData = family
      ? {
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
      : base
    importToPass({ fullPass: merged, step: 3 })
  }

  const requestScenario = (id: string) => {
    setGateIntent({ kind: 'scenario', scenarioId: id })
  }

  const requestSwitch = () => setGateIntent({ kind: 'switch' })

  const readinessDraft = {
    vitals: vitalsNote || temperature,
    duration: selectedDuration?.label ?? '',
    medsTried,
    allergies,
    question,
  }

  const jumpToReadiness = (id: ReadinessItemId) => {
    if (pass) {
      setDraftPassId(pass.passId)
      setPass(null)
    }
    if (id === 'allergies') goTo(0)
    else if (id === 'question') goTo(3)
    else goTo(2)
  }

  const toggleCategory = (id: string) => {
    setError(null)
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const addCustomSymptom = () => {
    const clean = customDraft.trim().replace(/\s+/g, ' ').slice(0, 56)
    if (!clean) return
    const exists =
      customSymptoms.some((s) => s.toLowerCase() === clean.toLowerCase()) ||
      selectedLabels.some((s) => s.toLowerCase() === clean.toLowerCase())
    if (!exists && customSymptoms.length < 8) {
      setCustomSymptoms((prev) => [...prev, clean])
    }
    setCustomDraft('')
    setError(null)
  }

  const handleCustomKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addCustomSymptom()
    }
  }

  const appendPromptChip = (phrase: string) => {
    setDescription((prev) => {
      if (prev.toLowerCase().includes(phrase.toLowerCase())) return prev
      const next = prev.trim() ? `${prev.trim()}${prev.trim().endsWith('.') ? '' : '.'} ${phrase}.` : `${phrase} — `
      return next.slice(0, 420)
    })
  }

  const toggleFlag = (flag: string) => {
    setRedFlags((prev) => (prev.includes(flag) ? prev.filter((item) => item !== flag) : [...prev, flag]))
  }


  const nextFromPatient = () => {
    if (patientName.trim().length < 1) {
      setError('Add a patient name (or nickname) so your doctor sees who this is for.')
      return
    }
    goTo(1)
  }

  const nextFromSymptoms = () => {
    if (totalSelectedSymptoms === 0 && !description.trim()) {
      setError('Pick at least one category, add a custom symptom, or describe what happened.')
      return
    }
    goTo(2)
  }

  const nextFromContext = () => {
    if (!selectedDuration) {
      setError('Choose how long this has been happening.')
      return
    }
    goTo(3)
  }

  const finalizePass = (family: FamilyProfile) => {
    if (!selectedDuration) {
      goTo(2)
      return
    }
    if (!question.trim()) {
      setError('Add a priority question for the doctor (or tap one of the quick starters below).')
      return
    }
    if (!triageChoice) {
      setError('Complete the 3-step Red-Flag vs. Wait check: Call 911 now, Nurse line today, or Routine visit.')
      return
    }

    const now = new Date()
    const primary = selectedLabels[0] || customSymptoms[0] || 'Custom concern'
    const created: PassData = {
      patientName: family.name || patientName.trim(),
      age: family.age || age.trim(),
      weight: profileWeightForPass(family) || weight.trim(),
      relationship: relationshipForRole(family.role),
      profileId: family.id,
      subjectRole: family.role,
      dob: family.dob || undefined,
      submittedBy: family.submittedBy,
      consentNote: family.consentNote,
      activeMeds: family.activeMeds || undefined,
      pharmacy: family.pharmacy || undefined,
      pediatrician: family.pediatrician || undefined,
      concern: primary,
      categories: selectedLabels,
      customSymptoms,
      description: description.trim(),
      duration: selectedDuration.label,
      course,
      triggers: triggers.trim(),
      relievers: relievers.trim(),
      severity,
      redFlags,
      temperature: temperature.trim(),
      medsTried: medsTried.trim(),
      allergies: family.allergies || allergies.trim(),
      conditions: family.conditions.trim() || undefined,
      visitGoal,
      question: question.trim(),
      extraQuestion: extraQuestion.trim(),
      passId: draftPassId || pass?.passId || makePassId(),
      vitals: vitalsNote.trim() || undefined,
      pinnedQuestions: pinned.questions.length > 0 ? [...pinned.questions] : undefined,
      triageChoice,
      date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    }
    setPass(created)
    save(created)
    setError(null)
    setDirection(1)
    setStep(4)
  }

  const generatePass = () => {
    if (!selectedDuration) {
      goTo(2)
      return
    }
    if (!question.trim()) {
      setError('Add a priority question for the doctor (or tap one of the quick starters below).')
      return
    }
    if (!triageChoice) {
      setError('Complete the 3-step Red-Flag vs. Wait check: Call 911 now, Nurse line today, or Routine visit.')
      return
    }
    if (!activeProfile) {
      setGateIntent({ kind: 'generate' })
      return
    }
    runTransition('Synthesizing handoff pass', ['Checking red flags', 'Formatting SBAR/SOAP', 'Generating handoff code'], () => {
      finalizePass(activeProfile)
    })
  }

  const handleProfileConfirm = (family: FamilyProfile) => {
    const intent = gateIntent
    setGateIntent(null)
    setActiveProfileId(family.id)
    applyProfileFields(family)
    setError(null)
    if (intent?.kind === 'scenario') {
      runTransition('Switching scenario', ['Applying confirmed profile', 'Checking red flags', 'Formatting SBAR/SOAP'], () => {
        loadScenarioNow(intent.scenarioId, family)
      })
      return
    }
    if (intent?.kind === 'generate') {
      runTransition('Synthesizing handoff pass', ['Checking red flags', 'Formatting SBAR/SOAP', 'Generating handoff code'], () => {
        finalizePass(family)
      })
      return
    }
    runTransition('Switching profile', ['Loading baseline record', 'Applying intake context', 'Updating profile bar'], () => {
      goTo(0)
    })
  }

  const reset = () => {
    setDirection(-1)
    if (activeProfile) {
      applyProfileFields(activeProfile)
    } else {
      setPatientName(profile?.name || '')
      setAge('')
      setWeight('')
      setAllergies('')
      setConditions('')
      setRelationship(defaultRelationshipForRole(profile?.role))
      setProfileMeta({})
    }
    setSelectedIds([])
    setCustomDraft('')
    setCustomSymptoms([])
    setDescription('')
    setDurationId('')
    setCourse('')
    setTriggers('')
    setRelievers('')
    setRedFlags([])
    setTemperature('')
    setMedsTried('')
    setSeverity(4)
    setVisitGoal('')
    setQuestion('')
    setExtraQuestion('')
    setPass(null)
    setError(null)
    setCopied(false)
    setDoctorViewOpen(false)
    setShareOpen(false)
    setVitalsNote('')
    setDraftPassId(null)
    setFollowUpOf(null)
    setCopiedPortal(false)
    setTriageChoice('')
    setSchoolMode(false)
    setHandoffOpen(false)
    setExamOpen(false)
    setStep(0)
  }

  const handleShare = async () => {
    if (!pass) return
    const url = shareUrl || buildShareUrl(pass, window.location.origin)
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `PediTalk Checkup Pass — ${pass.patientName || pass.concern}`,
          text: passToText(pass),
          url,
        })
        return
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
    setShareOpen(true)
  }

  const copyUrl = async () => {
    if (!shareUrl) return
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  const copyPortal = async () => {
    if (!pass) return
    try {
      await navigator.clipboard.writeText(passToPortalText(pass))
      setCopiedPortal(true)
      window.setTimeout(() => setCopiedPortal(false), 2200)
    } catch {
      setCopiedPortal(false)
    }
  }

  const done = step >= 4

  const gateScenario = gateIntent?.kind === 'scenario' ? getScenario(gateIntent.scenarioId) : null
  const gateInitialDraft = gateScenario
    ? {
        name: gateScenario.pass.patientName || '',
        age: gateScenario.pass.age || '',
        role: (gateScenario.pass.relationship === 'Self / Teen' ? 'teen' : 'child') as SubjectRole,
        weightLbs: String(parseWeight(gateScenario.pass.weight).lbs ?? ''),
      }
    : gateIntent?.kind === 'generate'
      ? {
          name: patientName,
          age,
          role: (profileMeta.subjectRole ?? (relationship === 'Child' ? 'child' : 'teen')) as SubjectRole,
          weightLbs: String(parseWeight(weight).lbs ?? ''),
        }
      : null

  const contextProfile = activeProfile
    ? {
        name: activeProfile.name,
        role: activeProfile.role,
        age: activeProfile.age || age,
        weight: profileWeightText(activeProfile) || weight,
        submittedBy: activeProfile.submittedBy,
        consentNote: activeProfile.consentNote,
        allergies: activeProfile.allergies || allergies,
        conditions: activeProfile.conditions || conditions,
        activeMeds: activeProfile.activeMeds,
        pharmacy: activeProfile.pharmacy,
        pediatrician: activeProfile.pediatrician,
      }
    : patientName.trim()
      ? {
          name: patientName,
          role: profileMeta.subjectRole,
          age,
          weight,
          submittedBy: profileMeta.submittedBy,
          allergies,
          conditions,
          activeMeds: profileMeta.activeMeds,
          pharmacy: profileMeta.pharmacy,
          pediatrician: profileMeta.pediatrician,
        }
      : null

  const clinicalTabs = pass
    ? [
        ...(careMode === 'clinician'
          ? [{ id: 'sbar-soap', label: 'SBAR / SOAP', content: <EhrClipboardPlugin data={pass} /> }]
          : []),
        {
          id: 'trajectory',
          label: 'Trajectory',
          content: (
            <TrajectoryPlugin
              data={pass}
              onTrendChange={(trend) => {
                const courseLabel =
                  trend === 'Worsening'
                    ? 'Getting worse'
                    : trend === 'Stable'
                      ? 'Staying the same'
                      : trend === 'Improving'
                        ? 'Slightly improving'
                        : trend === 'Fluctuating'
                          ? 'Comes & goes'
                          : undefined
                if (!courseLabel) return
                setPass((current) => {
                  if (!current) return current
                  const next = { ...current, course: courseLabel }
                  save(next)
                  return next
                })
              }}
            />
          ),
        },
        { id: 'dosing', label: 'Dosing', content: <DosingTimerPlugin data={pass} /> },
        {
          id: 'school',
          label: 'School note',
          content: (
            <div className="flex flex-col gap-4">
              <SchoolExcusePlugin data={pass} />
              <div className="flex flex-col items-start gap-2 border-t border-[#F1F5F9] pt-3">
                <button
                  type="button"
                  onClick={() => setSchoolMode((value) => !value)}
                  aria-pressed={schoolMode}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs font-bold text-[#0F172A] transition-colors hover:border-[#0F766E] hover:text-[#0F766E]"
                >
                  <GraduationCap className="size-4" aria-hidden="true" />
                  {schoolMode ? 'Hide School / Camp / Coach Note' : 'Open School / Camp / Coach Note'}
                </button>
                {schoolMode && (
                  <>
                    <SchoolPassCard data={pass} className="max-w-md" />
                    <button
                      type="button"
                      onClick={() => printSchoolPass(pass)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#0F766E] px-3 text-xs font-semibold text-white"
                    >
                      <Printer className="size-3.5" aria-hidden="true" />
                      Print Coach Card
                    </button>
                  </>
                )}
              </div>
            </div>
          ),
        },
        { id: 'bilingual', label: 'EN | ES', content: <BilingualExamPlugin data={pass} /> },
        {
          id: 'follow-up',
          label: 'Follow-up',
          content: <FollowUpChecklist data={pass} storageKey={pass.passId} />,
        },
      ]
    : []

  return (
    <div className="relative mx-auto w-full max-w-4xl overflow-hidden rounded-md border border-border bg-card">
      {/* Progress bar */}
      <div className="flex items-center gap-4 border-b border-border bg-[#F8FAFC] px-5 py-4 sm:px-8 sm:py-5">
        <motion.button
          type="button"
          onClick={done ? () => goTo(3) : () => goTo(Math.max(0, step - 1))}
          disabled={step === 0}
          whileTap={{ scale: 0.97 }}
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card text-foreground ring-1 ring-border transition-opacity disabled:pointer-events-none disabled:opacity-0"
          aria-label={done ? 'Edit pass details' : 'Previous step'}
        >
          {done ? <Pencil className="size-4" aria-hidden="true" /> : <ArrowLeft className="size-4" aria-hidden="true" />}
        </motion.button>

        <div
          className="flex flex-1 gap-2"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={4}
          aria-valuenow={Math.min(step + (done ? 0 : 1), 4)}
          aria-label="Visit Notes progress"
        >
          {stepLabels.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                if (i < step || (done && i <= 3)) goTo(i)
              }}
              className="flex flex-1 flex-col gap-1.5 text-left"
              disabled={!done && i > step}
            >
              <div className="h-2 overflow-hidden rounded-full bg-secondary">
                <motion.div
                  className="h-full rounded-full bg-primary"
                  initial={false}
                  animate={{ width: i < step ? '100%' : i === step ? '55%' : '0%' }}
                  transition={spring}
                />
              </div>
              <span
                className={cn(
                  'hidden text-center font-mono text-[10px] font-bold uppercase tracking-widest sm:block',
                  i <= step ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                {`${i + 1}. ${label}`}
              </span>
            </button>
          ))}
        </div>

        <span className="w-12 shrink-0 text-right font-mono text-sm font-bold text-muted-foreground">
          {done ? 'Ready' : `${step + 1}/4`}
        </span>
      </div>

      {/* ER triage warning: appears immediately when emergency or urgent signs are present */}
      <ErTriageBanner triage={triage} className="mx-5 mt-4 sm:mx-8" />

      {/* Step Body */}
      <div className="relative px-5 pb-7 pt-6 sm:px-8 sm:pb-9 sm:pt-8">
        {!done && (
          <>
          <div className="mb-4 flex flex-col gap-2.5">
            <ScenarioSwitcher compact activeId={currentScenarioId} onSelect={(scenario) => requestScenario(scenario.id)} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Private · Saved on this device
              </span>
            </div>
          </div>
          <ProfileContextBar profile={contextProfile} onSwitch={requestSwitch} className="mb-4" />
          <ReadinessMeter data={readinessDraft} onJump={jumpToReadiness} className="mb-5" />
          </>
        )}
        {followUpOf && !done && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-md bg-primary/15 px-4 py-2.5 text-xs font-semibold text-foreground ring-1 ring-border">
            <span>
              Follow-up copy of <strong>{followUpOf}</strong> · updating pass <strong>{draftPassId}</strong>.
            </span>
            <button type="button" onClick={() => setFollowUpOf(null)} className="text-[11px] font-bold underline-offset-2 hover:underline">
              Dismiss
            </button>
          </div>
        )}
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          {/* STEP 1: PATIENT */}
          {step === 0 && (
            <motion.div
              key="step-patient"
              custom={direction}
              variants={{
                enter: (d: number) => ({ x: d * 40, opacity: 0 }),
                center: { x: 0, opacity: 1 },
                exit: (d: number) => ({ x: d * -40, opacity: 0 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={spring}
              className="flex flex-col gap-6"
            >
              <div className="flex flex-col gap-1">
                <h3 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Who is this pass for?
                </h3>
                <p className="text-base text-muted-foreground">
                  Tell us who needs care. Add weight if you know it, so dosing info is right.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-[1.4fr_0.6fr_0.8fr]">
                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  Patient Name
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => {
                      setPatientName(e.target.value)
                      setError(null)
                    }}
                    placeholder="e.g., Maya Patel"
                    autoComplete="name"
                    maxLength={60}
                    className="h-13 rounded-md border-2 border-border bg-background px-4 text-base font-medium outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  Age
                  <input
                    type="text"
                    value={age}
                    onChange={(e) => setAge(e.target.value.slice(0, 14))}
                    placeholder="e.g., 16"
                    className="h-13 rounded-md border-2 border-border bg-background px-4 text-base font-medium outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  <span>
                    Weight <span className="font-medium text-muted-foreground">(optional)</span>
                  </span>
                  <input
                    type="text"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value.slice(0, 20))}
                    placeholder="e.g., 118 lbs"
                    className="h-13 rounded-md border-2 border-border bg-background px-4 text-base font-medium outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary"
                  />
                  <span className="text-[11px] font-semibold text-primary" aria-live="polite">
                    {weight.trim() && dosing.weight.kg ? `≈ ${dosing.weight.kg} kg` : '\u00A0'}
                  </span>
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  <span className="flex items-center gap-1">
                    <ShieldAlert className="size-3.5 text-red-600" aria-hidden="true" />
                    Known allergies <span className="font-medium text-muted-foreground">(optional)</span>
                  </span>
                  <input
                    type="text"
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value.slice(0, 120))}
                    placeholder="e.g., Penicillin, None"
                    className="h-12 rounded-md border-2 border-border bg-background px-4 text-sm font-medium outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  <span>
                    Chronic conditions <span className="font-medium text-muted-foreground">(optional)</span>
                  </span>
                  <input
                    type="text"
                    value={conditions}
                    onChange={(e) => setConditions(e.target.value.slice(0, 140))}
                    placeholder="e.g., Asthma, eczema"
                    className="h-12 rounded-md border-2 border-border bg-background px-4 text-sm font-medium outline-none focus:border-primary"
                  />
                </label>
              </div>

              {weight.trim() ? (
                dosing.references.length > 0 ? (
                  <div className="flex flex-col gap-3 rounded-md border border-primary/25 bg-primary/5 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 text-sm font-extrabold">
                        <ClipboardList className="size-4 text-primary" aria-hidden="true" />
                        Weight-based OTC dosing reference
                      </p>
                      <span className="rounded-full bg-card px-2.5 py-1 font-mono text-[10px] font-bold text-primary ring-1 ring-primary/25">
                        {dosing.weight.lbs} lbs · {dosing.weight.kg} kg
                        {dosing.weight.assumedUnit ? ` (assumed ${dosing.weight.assumedUnit})` : ''}
                      </span>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {dosing.references.map((ref) => (
                        <div key={ref.drug} className="flex flex-col gap-1 rounded-md bg-card p-3 ring-1 ring-border">
                          <p className="text-xs font-extrabold">{ref.drug}</p>
                          <p className="text-sm font-bold text-primary">{ref.doseRange}</p>
                          <p className="text-[11px] font-semibold text-muted-foreground">{ref.volumeRange}</p>
                          <p className="text-[11px] leading-snug text-foreground/90">{ref.frequency}</p>
                          <p className="text-[11px] font-bold text-foreground/90">{ref.maxDaily}</p>
                          <ul className="mt-0.5 flex flex-col gap-0.5 text-[10.5px] leading-snug text-muted-foreground">
                            {ref.cautions.map((c) => (
                              <li key={c}>• {c}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <p className="text-[10.5px] leading-snug text-muted-foreground">
                      Educational reference only — not a prescription. Confirm the exact product, concentration, and dose with your pediatrician or pharmacist.
                    </p>
                  </div>
                ) : (
                  <p className="text-xs font-semibold text-muted-foreground">
                    Add a number like “55 lbs” or “25 kg” to see weight-based dosing references.
                  </p>
                )
              ) : null}

              <fieldset className="flex flex-col gap-2">
                <legend className="text-sm font-bold">Relationship</legend>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {relationships.map((rel) => {
                    const selected = relationship === rel
                    return (
                      <motion.button
                        key={rel}
                        type="button"
                        whileTap={{ scale: 0.985 }}
                        onClick={() => setRelationship(rel)}
                        aria-pressed={selected}
                        className={cn(
                          'flex h-13 items-center justify-center gap-2 rounded-md border-2 px-4 text-sm font-bold transition-colors',
                          selected
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-background text-foreground hover:border-primary/40',
                        )}
                      >
                        <UserRound className="size-4" aria-hidden="true" />
                        {rel}
                      </motion.button>
                    )
                  })}
                </div>
              </fieldset>

              {profile && (
                <p className="rounded-md bg-primary/10 px-4 py-2.5 text-xs font-semibold text-primary">
                  Signed in as {profile.name} — your name is pre-filled and passes automatically save to your wallet.
                </p>
              )}

              {error && (
                <p role="alert" className="text-sm font-semibold text-[#B91C1C]">
                  {error}
                </p>
              )}

              <motion.button
                type="button"
                whileTap={{ scale: 0.99 }}
                onClick={nextFromPatient}
                className="flex h-14 items-center justify-center gap-2 rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground"
              >
                Next: Select all symptoms
                <ArrowRight className="size-4" aria-hidden="true" />
              </motion.button>
            </motion.div>
          )}

          {/* STEP 2: MULTI-SELECT SYMPTOMS + CUSTOM UNLISTED */}
          {step === 1 && (
            <motion.div
              key="step-symptoms"
              custom={direction}
              variants={{
                enter: (d: number) => ({ x: d * 40, opacity: 0 }),
                center: { x: 0, opacity: 1 },
                exit: (d: number) => ({ x: d * -40, opacity: 0 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={spring}
              className="flex flex-col gap-6"
            >
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <h3 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
                    What&apos;s bothering {relationship === 'Self / Teen' ? 'you' : patientName.split(' ')[0] || 'them'}?
                  </h3>
                  <p className="text-base text-muted-foreground">
                    Select <strong>all</strong> that apply — or type any symptom not listed below.
                  </p>
                </div>
                {totalSelectedSymptoms > 0 && (
                  <span className="rounded-full bg-primary/12 px-3 py-1 font-mono text-xs font-bold text-primary">
                    {totalSelectedSymptoms} selected
                  </span>
                )}
              </div>

              {/* Multi-select 8 category tiles */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {concerns.map((opt, i) => {
                  const selected = selectedIds.includes(opt.id)
                  const Icon = opt.icon
                  return (
                    <motion.button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleCategory(opt.id)}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ ...spring, delay: 0.02 * i }}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.985 }}
                      aria-pressed={selected}
                      className={cn(
                        'relative flex min-h-[104px] flex-col items-start justify-between gap-2.5 rounded-md border-2 p-3.5 text-left transition-colors',
                        selected
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background text-foreground hover:border-primary/40',
                      )}
                    >
                      <span
                        className={cn(
                          'flex size-9 items-center justify-center rounded-xl',
                          selected ? 'bg-primary-foreground/20' : 'bg-primary/10 text-primary',
                        )}
                      >
                        {selected ? <Check className="size-4" aria-hidden="true" /> : <Icon className="size-4" aria-hidden="true" />}
                      </span>
                      <span className="text-sm font-bold leading-tight">{opt.label}</span>
                    </motion.button>
                  )
                })}
              </div>

              {/* Custom / Unlisted Symptom Builder */}
              <div className="flex flex-col gap-2.5 rounded-md border-2 border-dashed border-primary/35 bg-primary/[0.03] p-4">
                <p className="text-sm font-bold text-foreground">
                  Not listed above? Add any other symptom or issue
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customDraft}
                    onChange={(e) => setCustomDraft(e.target.value.slice(0, 56))}
                    onKeyDown={handleCustomKey}
                    placeholder="e.g., Ear popping, ankle swelling, blurred vision, bee sting…"
                    className="h-11 flex-1 rounded-xl border-2 border-border bg-card px-3.5 text-sm font-medium outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={addCustomSymptom}
                    disabled={!customDraft.trim()}
                    className="flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground disabled:opacity-40"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    Add
                  </button>
                </div>
                {customSymptoms.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {customSymptoms.map((sym) => (
                      <span
                        key={sym}
                        className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-foreground ring-1 ring-border"
                      >
                        {sym}
                        <button
                          type="button"
                          onClick={() => setCustomSymptoms((prev) => prev.filter((item) => item !== sym))}
                          aria-label={`Remove ${sym}`}
                          className="rounded-full p-0.5 hover:bg-primary/25"
                        >
                          <X className="size-3" aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Detailed narrative */}
              <div className="flex flex-col gap-2">
                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  Describe exactly what happened / specific symptoms in your own words
                  <textarea
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value.slice(0, 420))
                      setError(null)
                    }}
                    rows={3}
                    placeholder="Where does it hurt? What did you notice first? Mention anything unusual so your doctor gets the full picture."
                    className="w-full resize-none rounded-md border-2 border-border bg-background px-4 py-3 text-base font-medium leading-relaxed outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary"
                  />
                </label>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {SYMPTOM_PROMPT_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => appendPromptChip(chip)}
                        className="rounded-full border border-border bg-secondary/70 px-2.5 py-1 text-[11px] font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary/10"
                      >
                        + {chip}
                      </button>
                    ))}
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">{`${description.length}/420`}</span>
                </div>
              </div>

              {error && (
                <p role="alert" className="text-sm font-semibold text-[#B91C1C]">
                  {error}
                </p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => goTo(0)}
                  className="flex h-14 items-center justify-center rounded-full border-2 border-border bg-background px-6 text-sm font-semibold"
                >
                  Back
                </button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.99 }}
                  onClick={nextFromSymptoms}
                  className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground"
                >
                  Next: Clinical context
                  <ArrowRight className="size-4" aria-hidden="true" />
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: CLINICAL CONTEXT, TIMELINE, SAFETY FLAGS, MEDS & ALLERGIES */}
          {step === 2 && (
            <motion.div
              key="step-context"
              custom={direction}
              variants={{
                enter: (d: number) => ({ x: d * 40, opacity: 0 }),
                center: { x: 0, opacity: 1 },
                exit: (d: number) => ({ x: d * -40, opacity: 0 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={spring}
              className="flex flex-col gap-6"
            >
              <div className="flex flex-col gap-1">
                <h3 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Give your doctor real clinical context
                </h3>
                <p className="text-base text-muted-foreground">
                  This is the exact intake info pediatricians ask first — skip anything that doesn&apos;t apply.
                </p>
              </div>

              {/* Duration */}
              <fieldset className="flex flex-col gap-2">
                <legend className="text-sm font-bold">How long has this been happening? *</legend>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {durations.map((opt) => {
                    const selected = durationId === opt.id
                    const Icon = opt.icon
                    return (
                      <motion.button
                        key={opt.id}
                        type="button"
                        whileTap={{ scale: 0.985 }}
                        onClick={() => {
                          setDurationId(opt.id)
                          setError(null)
                        }}
                        aria-pressed={selected}
                        className={cn(
                          'flex flex-col items-start gap-2 rounded-md border-2 p-3 text-left transition-colors',
                          selected
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-background text-foreground hover:border-primary/40',
                        )}
                      >
                        <Icon className="size-4" aria-hidden="true" />
                        <span className="text-sm font-bold leading-tight">{opt.label}</span>
                      </motion.button>
                    )
                  })}
                </div>
              </fieldset>

              {/* Symptom Course / Progression */}
              <fieldset className="flex flex-col gap-2">
                <legend className="text-sm font-bold">
                  How is it changing? <span className="font-medium text-muted-foreground">(optional)</span>
                </legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {COURSE_OPTIONS.map((opt) => {
                    const selected = course === opt.label
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setCourse(selected ? '' : opt.label)}
                        aria-pressed={selected}
                        className={cn(
                          'rounded-md border-2 px-3 py-2.5 text-left transition-colors',
                          selected
                            ? 'border-foreground bg-primary text-primary-foreground'
                            : 'border-border bg-background hover:border-foreground/35',
                        )}
                      >
                        <span className="block text-xs font-bold leading-tight">{opt.label}</span>
                        <span className={cn('mt-0.5 block text-[11px]', selected ? 'opacity-80' : 'text-muted-foreground')}>
                          {opt.hint}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              {/* Triggers & Relievers */}
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  <span>
                    Triggers / what makes it worse <span className="font-medium text-muted-foreground">(optional)</span>
                  </span>
                  <input
                    type="text"
                    value={triggers}
                    onChange={(e) => setTriggers(e.target.value.slice(0, 140))}
                    placeholder="e.g., Running, bright screens, swallowing"
                    className="h-12 rounded-md border-2 border-border bg-background px-4 text-sm font-medium outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  <span>
                    What helps / relieves it <span className="font-medium text-muted-foreground">(optional)</span>
                  </span>
                  <input
                    type="text"
                    value={relievers}
                    onChange={(e) => setRelievers(e.target.value.slice(0, 140))}
                    placeholder="e.g., Rest, dark room, cold compress"
                    className="h-12 rounded-md border-2 border-border bg-background px-4 text-sm font-medium outline-none focus:border-primary"
                  />
                </label>
              </div>

              {/* Associated Symptoms / Safety Screening Checklist */}
              <div className="flex flex-col gap-2.5 rounded-md border border-border bg-secondary/35 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold">Quick safety &amp; associated symptom check</p>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Tap any that apply
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {RED_FLAG_OPTIONS.map((flag) => {
                    const checked = redFlags.includes(flag)
                    const isHigh =
                      flag === 'Trouble breathing' ||
                      flag === 'Can’t keep fluids down' ||
                      flag === 'Dizziness / fainting' ||
                      flag === 'Head hit / sports injury'
                    return (
                      <button
                        key={flag}
                        type="button"
                        onClick={() => toggleFlag(flag)}
                        aria-pressed={checked}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-bold transition-colors',
                          checked
                            ? isHigh
                              ? 'border-red-600 bg-red-600 text-white'
                              : 'border-foreground bg-primary text-primary-foreground'
                            : 'border-border bg-card text-foreground hover:border-foreground/40',
                        )}
                      >
                        {checked && <Check className="size-3" aria-hidden="true" />}
                        {flag}
                      </button>
                    )
                  })}
                </div>
                {flagged && (
                  <p className="mt-1 flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-900 ring-1 ring-red-500/40">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-red-600" aria-hidden="true" />
                    High-priority symptom selected. This will highlight your pass &amp; printout as HIGH urgency. For severe emergencies, call 911 now.
                  </p>
                )}
              </div>

              {/* Structured triage screening */}
              <div
                className={cn(
                  'flex flex-col gap-2.5 rounded-md border-2 p-4',
                  triage.level === 'emergency' && 'border-red-600 bg-red-50 text-red-950',
                  triage.level === 'urgent' && 'border-red-500/60 bg-red-50/70 text-red-950',
                  triage.level === 'soon' && 'border-amber-500/60 bg-amber-50 text-amber-950',
                  triage.level === 'routine' && 'border-primary/30 bg-primary/5 text-foreground',
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-sm font-extrabold">
                    <Stethoscope className="size-4" aria-hidden="true" />
                    Triage screening
                  </p>
                  <span className="rounded-full bg-card px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ring-1 ring-foreground/15">
                    {triage.label}
                  </span>
                </div>
                <p className="text-xs font-semibold leading-relaxed">{triage.advice}</p>
                {triage.reasons.length > 0 && (
                  <ul className="flex flex-col gap-1 text-[11px] font-semibold leading-relaxed">
                    {triage.reasons.map((r) => (
                      <li key={r}>• {r}</li>
                    ))}
                  </ul>
                )}
                {triage.suggestedFlags.some((f) => !redFlags.includes(f)) && (
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <span className="text-[11px] font-bold opacity-80">Suggested safety flags:</span>
                    {triage.suggestedFlags
                      .filter((f) => !redFlags.includes(f))
                      .map((flag) => (
                        <button
                          key={flag}
                          type="button"
                          onClick={() => toggleFlag(flag)}
                          className="rounded-full bg-card px-2.5 py-1 text-[11px] font-bold ring-1 ring-foreground/15 hover:bg-secondary"
                        >
                          + {flag}
                        </button>
                      ))}
                  </div>
                )}
              </div>

              {/* Temp, Meds Tried, Known Allergies */}
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  Temperature
                  <input
                    type="text"
                    value={temperature}
                    onChange={(e) => setTemperature(e.target.value.slice(0, 24))}
                    placeholder="e.g., 101.2°F"
                    className="h-12 rounded-md border-2 border-border bg-background px-4 text-sm font-medium outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  Meds / remedies tried
                  <input
                    type="text"
                    value={medsTried}
                    onChange={(e) => setMedsTried(e.target.value.slice(0, 140))}
                    placeholder="e.g., Ibuprofen 200mg, 7 AM"
                    className="h-12 rounded-md border-2 border-border bg-background px-4 text-sm font-medium outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  <span className="flex items-center gap-1">
                    <ShieldAlert className="size-3.5 text-red-600" aria-hidden="true" />
                    Known allergies
                  </span>
                  <input
                    type="text"
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value.slice(0, 120))}
                    placeholder="e.g., Penicillin, None"
                    className="h-12 rounded-md border-2 border-border bg-background px-4 text-sm font-medium outline-none focus:border-red-500"
                  />
                </label>
              </div>

              {error && (
                <p role="alert" className="text-sm font-semibold text-[#B91C1C]">
                  {error}
                </p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => goTo(1)}
                  className="flex h-14 items-center justify-center rounded-full border-2 border-border bg-background px-6 text-sm font-semibold"
                >
                  Back
                </button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.99 }}
                  onClick={nextFromContext}
                  className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground"
                >
                  Next: Urgency &amp; questions
                  <ArrowRight className="size-4" aria-hidden="true" />
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* STEP 4: URGENCY, VISIT GOAL & PRIORITY QUESTIONS */}
          {step === 3 && (
            <motion.div
              key="step-urgency"
              custom={direction}
              variants={{
                enter: (d: number) => ({ x: d * 40, opacity: 0 }),
                center: { x: 0, opacity: 1 },
                exit: (d: number) => ({ x: d * -40, opacity: 0 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={spring}
              className="flex flex-col gap-6"
            >
              <div className="flex flex-col gap-1">
                <h3 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Set urgency &amp; your priority question
                </h3>
                <p className="text-base text-muted-foreground">
                  Your urgency level prints clearly in color at the top of the doctor&apos;s handout.
                </p>
              </div>

              {/* Urgency / Impact Slider (1-10) */}
              <div
                className={cn(
                  'flex flex-col gap-3 rounded-md border-2 p-5 transition-colors',
                  urgency.soft,
                  urgency.border,
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="urgency-slider" className="text-sm font-extrabold text-foreground">
                    Urgency / Impact Level (1–10)
                  </label>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-extrabold uppercase tracking-wide',
                      urgency.pill,
                    )}
                  >
                    {urgency.level === 'High' && <AlertTriangle className="size-3.5" aria-hidden="true" />}
                    {urgency.label}
                  </span>
                </div>
                <input
                  id="urgency-slider"
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={severity}
                  onChange={(e) => setSeverity(Number(e.target.value))}
                  style={{ accentColor: urgency.accentHex }}
                  className="h-2.5 w-full cursor-pointer appearance-none rounded-full bg-white/80"
                />
                <div className="flex justify-between font-mono text-[10px] font-bold uppercase tracking-widest">
                  <span className="text-primary">1–3 Low</span>
                  <span className="text-amber-800">4–7 Moderate</span>
                  <span className="text-red-700">8–10 High</span>
                </div>
                <p className="text-xs font-semibold leading-relaxed text-foreground/90">{urgency.hint}</p>
              </div>

              {/* Visit Goal */}
              <fieldset className="flex flex-col gap-2">
                <legend className="text-sm font-bold">
                  Main goal for this visit <span className="font-medium text-muted-foreground">(optional)</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {VISIT_GOALS.map((goal) => {
                    const selected = visitGoal === goal
                    return (
                      <button
                        key={goal}
                        type="button"
                        onClick={() => setVisitGoal(selected ? '' : goal)}
                        aria-pressed={selected}
                        className={cn(
                          'rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition-colors',
                          selected
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-background text-foreground hover:border-primary/40',
                        )}
                      >
                        {goal}
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              {(pinned.questions.length > 0 || vitalsNote.trim()) && (
                <div className="flex flex-col gap-2.5 rounded-md border border-border bg-secondary/35 p-4">
                  {vitalsNote.trim() && (
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Attached vitals</p>
                        <p className="mt-0.5 text-sm font-semibold leading-snug">{vitalsNote}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setVitalsNote('')}
                        aria-label="Remove attached vitals"
                        className="rounded-full p-1 text-muted-foreground hover:bg-card hover:text-foreground"
                      >
                        <X className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                  {pinned.questions.length > 0 && (
                    <div className="flex flex-col gap-1.5">
                      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Pinned from Playbook</p>
                      {pinned.questions.map((q) => (
                        <div
                          key={q}
                          className="flex items-start justify-between gap-2 rounded-xl bg-card px-3 py-2 text-xs font-semibold ring-1 ring-border"
                        >
                          <span>“{q}”</span>
                          <button
                            type="button"
                            onClick={() => pinned.remove(q)}
                            aria-label={`Remove pinned question: ${q}`}
                            className="shrink-0 text-muted-foreground hover:text-[#B91C1C]"
                          >
                            <X className="size-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Priority Question + Optional 2nd Question */}
              <div className="flex flex-col gap-2.5">
                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  Priority Question for the Doctor *
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => {
                      setQuestion(e.target.value.slice(0, 180))
                      setError(null)
                    }}
                    placeholder="e.g., Could this involve a growth plate, and when is it safe to play again?"
                    className="h-13 rounded-md border-2 border-border bg-background px-4 text-base font-medium outline-none focus:border-primary"
                  />
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {questions.map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setQuestion(q.label)
                        setError(null)
                      }}
                      className="rounded-full border border-border bg-secondary/70 px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary/10"
                    >
                      + {q.label}
                    </button>
                  ))}
                </div>
                <label className="mt-1 flex flex-col gap-1.5 text-sm font-bold">
                  <span>
                    Second Question <span className="font-medium text-muted-foreground">(optional)</span>
                  </span>
                  <input
                    type="text"
                    value={extraQuestion}
                    onChange={(e) => setExtraQuestion(e.target.value.slice(0, 160))}
                    placeholder="e.g., What signs mean we should come back or call tonight?"
                    className="h-12 rounded-md border-2 border-border bg-background px-4 text-sm font-medium outline-none focus:border-primary"
                  />
                </label>
              </div>

              {/* 3-step Red-Flag vs. Wait check */}
              <fieldset className="flex flex-col gap-2.5 rounded-md border-2 border-border bg-secondary/25 p-4">
                <legend className="px-1 text-sm font-extrabold">
                  Red-Flag vs. Wait check · choose one before you finalize
                </legend>
                <p className="text-xs font-medium leading-relaxed text-muted-foreground">
                  This is a parent checklist, not a medical decision. Pick the line that best matches right now.
                </p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {(
                    [
                      {
                        id: '911' as const,
                        title: 'Call 911 now',
                        hint: 'Trouble breathing, blue lips, seizure, fainting, or hard to wake.',
                        icon: Siren,
                        tone: 'red',
                      },
                      {
                        id: 'nurse' as const,
                        title: 'Nurse line today',
                        hint: 'Fever in a baby under 3 months, worsening pain, or cannot keep fluids down.',
                        icon: PhoneCall,
                        tone: 'amber',
                      },
                      {
                        id: 'routine' as const,
                        title: 'Routine visit',
                        hint: 'No red flags right now. Watch for changes and bring questions to the visit.',
                        icon: Check,
                        tone: 'emerald',
                      },
                    ]
                  ).map((option) => {
                    const selected = triageChoice === option.id
                    const Icon = option.icon
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setTriageChoice(option.id)
                          setError(null)
                        }}
                        aria-pressed={selected}
                        className={cn(
                          'flex flex-col items-start gap-1.5 rounded-md border-2 p-3 text-left transition-colors',
                          selected
                            ? option.tone === 'red'
                              ? 'border-red-600 bg-red-600 text-white'
                              : option.tone === 'amber'
                                ? 'border-amber-500 bg-amber-400 text-foreground'
                                : 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-background hover:border-foreground/30',
                        )}
                      >
                        <span className="flex items-center gap-1.5 text-xs font-extrabold">
                          <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                          {option.title}
                        </span>
                        <span className={cn('text-[11px] font-medium leading-snug', selected ? 'opacity-90' : 'text-muted-foreground')}>
                          {option.hint}
                        </span>
                      </button>
                    )
                  })}
                </div>
                {triageChoice === '911' && (
                  <p className="rounded-xl bg-red-600 px-3 py-2 text-xs font-extrabold text-white">
                    Call 911 now. Do not wait for an appointment. This pass is only for your records.
                  </p>
                )}
                {triageChoice === 'nurse' && (
                  <p className="rounded-xl bg-amber-100 px-3 py-2 text-xs font-bold text-amber-950 ring-1 ring-amber-500/40">
                    Call your clinic or nurse line today. Go to the ER if breathing or alertness changes.
                  </p>
                )}
                {triageChoice === 'routine' && (
                  <p className="rounded-xl bg-primary/10 px-3 py-2 text-xs font-bold text-primary ring-1 ring-primary/25">
                    Routine visit selected. Watch for new red flags and call the nurse line if anything worsens.
                  </p>
                )}
              </fieldset>

              {error && (
                <p role="alert" className="text-sm font-semibold text-[#B91C1C]">
                  {error}
                </p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => goTo(2)}
                  className="flex h-14 items-center justify-center rounded-full border-2 border-border bg-background px-6 text-sm font-semibold"
                >
                  Back
                </button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.99 }}
                  onClick={generatePass}
                  className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground"
                >
                  Create My Visit Notes
                  <Check className="size-4" aria-hidden="true" />
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* FINISHED PASS */}
          {done && pass && (
            <motion.div
              key="step-pass"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={spring}
              className="flex flex-col items-center gap-6"
            >
              {followUpOf && (
                <p className="rounded-full bg-primary/15 px-4 py-1.5 text-xs font-bold text-foreground ring-1 ring-border">
                  Updated follow-up of {followUpOf} · saved as {pass.passId}
                </p>
              )}
              <div className="flex flex-col items-center gap-1 text-center">
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">
                  Visit Notes {pass.passId} · Ready to show
                </p>
                <h3 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  You&apos;re ready, {pass.patientName?.split(' ')[0] || 'let’s go'}.
                </h3>
                <p className="max-w-lg text-sm text-muted-foreground sm:text-base">
                  Show it to your doctor, print a one-page sheet, or share a simple link.
                </p>
              </div>

              <ProfileContextBar profile={contextProfile} onSwitch={requestSwitch} className="w-full max-w-4xl" />

              <div className="flex w-full max-w-4xl flex-col gap-3">
                <ModeToggle mode={careMode} onChange={setCareMode} className="self-center" />
                <ReadinessMeter data={pass} onJump={jumpToReadiness} />
              </div>

              <div className="w-full max-w-4xl overflow-hidden rounded-md border border-[#E2E8F0] bg-white">
                <PassMetricsStrip data={pass} className="border-y-0" />
              </div>

              <div className="flex w-full max-w-3xl justify-center">
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="w-full"
                >
                  <PassCard
                    data={pass}
                    showSbar={careMode === 'clinician'}
                    careAction
                    notchClassName="bg-card"
                  />
                </motion.div>
              </div>

              {/* Triage & red-flag engine */}
              <div className="w-full max-w-4xl">
                <TriageRedFlagPlugin data={pass} />
              </div>

              {/* Deep clinical drawers tucked into tabs */}
              {clinicalTabs.length > 0 && (
                <ToolTabs
                  className="w-full max-w-4xl"
                  label="Clinical tools"
                  tabs={clinicalTabs}
                  defaultId={careMode === 'clinician' ? 'sbar-soap' : 'trajectory'}
                />
              )}

              {/* 3 primary actions */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...spring, delay: 0.25 }}
                className="grid w-full max-w-xl grid-cols-1 gap-2.5 sm:grid-cols-3"
              >
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  onClick={() => printPass(pass)}
                  className="flex h-13 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  <Printer className="size-4 shrink-0" aria-hidden="true" />
                  Print for the Doctor
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  onClick={() => setHandoffOpen(true)}
                  className="flex h-13 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  <HeartHandshake className="size-4 shrink-0" aria-hidden="true" />
                  Send to Clinic
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  onClick={handleShare}
                  className="flex h-13 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  {copied ? <Check className="size-4 shrink-0" aria-hidden="true" /> : <Share2 className="size-4 shrink-0" aria-hidden="true" />}
                  <span aria-live="polite">{copied ? 'Link Copied!' : 'Share Simple Summary'}</span>
                </motion.button>
              </motion.div>

              {/* Secondary tools, tucked under the 3 primary actions */}
              <div className="flex w-full max-w-xl flex-col items-center gap-2">
                <div className="h-px w-full bg-border" aria-hidden="true" />
                <p className="text-[11px] font-semibold text-muted-foreground">More options</p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={copyPortal}
                  className="flex h-10 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-semibold hover:bg-secondary"
                >
                  {copiedPortal ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
                  <span aria-live="polite">{copiedPortal ? 'Copied for Portal!' : 'Copy for Patient Portal'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadPassPng(pass)}
                  className="flex h-10 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-semibold hover:bg-secondary"
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  Save as Image
                </button>
                <button
                  type="button"
                  onClick={() => setDoctorViewOpen(true)}
                  className="flex h-10 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-semibold hover:bg-secondary"
                >
                  <Maximize2 className="size-3.5" aria-hidden="true" />
                  Full-Screen for Doctor
                </button>
                <button
                  type="button"
                  onClick={() => setExamOpen(true)}
                  className="flex h-10 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-semibold hover:bg-secondary"
                >
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                  English | Spanish
                </button>
                <button
                  type="button"
                  onClick={() => navigate('vault')}
                  className="flex h-10 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-semibold hover:bg-secondary"
                >
                  <Camera className="size-3.5" aria-hidden="true" />
                  Photo Locker
                </button>
                <button
                  type="button"
                  onClick={() => save(pass)}
                  disabled={saved}
                  className={cn(
                    'flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors',
                    saved ? 'bg-primary/10 text-primary' : 'border border-border bg-background hover:bg-secondary',
                  )}
                >
                  {saved ? <Check className="size-3.5" aria-hidden="true" /> : <BookmarkPlus className="size-3.5" aria-hidden="true" />}
                  {saved ? 'Saved' : 'Save to This Device'}
                </button>
                <button
                  type="button"
                  onClick={() => goTo(1)}
                  className="flex h-10 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-semibold hover:bg-secondary"
                >
                  <Pencil className="size-3.5" aria-hidden="true" />
                  Edit Details
                </button>
                <button
                  type="button"
                  onClick={reset}
                  className="flex h-10 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-semibold hover:bg-secondary"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  Start Over
                </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Full-Screen Doctor Presentation Modal */}
      {pass && (
        <Modal open={doctorViewOpen} onClose={() => setDoctorViewOpen(false)} labelledBy="doctor-card-title" wide>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-primary">
                Full-Screen View · {pass.passId}
              </p>
              <h2 id="doctor-card-title" className="text-2xl font-extrabold tracking-tight">
                {pass.patientName || 'Patient'}
                {pass.age ? ` · Age ${pass.age}` : ''}
                {pass.weight ? ` · ${pass.weight}` : ''}
              </h2>
              <p className="text-xs font-semibold text-muted-foreground">
                {pass.relationship || 'Self / Teen'} · {[pass.date, pass.time].filter(Boolean).join(' · ')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDoctorViewOpen(false)}
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary"
              aria-label="Close doctor card"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div
            className={cn(
              'mt-4 flex flex-wrap items-center justify-between gap-2 rounded-md border-2 px-4 py-3',
              getUrgencyMeta(pass.severity, pass.redFlags).soft,
              getUrgencyMeta(pass.severity, pass.redFlags).border,
            )}
          >
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest opacity-80">How Urgent</p>
              <p className="text-lg font-extrabold">{getUrgencyMeta(pass.severity, pass.redFlags).label}</p>
            </div>
            <p className="max-w-[210px] text-xs font-semibold leading-snug sm:text-right">
              {getUrgencyMeta(pass.severity, pass.redFlags).hint}
            </p>
          </div>

          <p className="mt-3 text-center text-[11px] font-semibold text-muted-foreground">
            Use the language switch on the card to show English or Spanish.
          </p>
          <div className="mt-4 flex flex-col items-center">
            <PassCard data={pass} showSbar notchClassName="bg-card" />
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => printPass(pass)}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              <Printer className="size-4" aria-hidden="true" />
              Print Sheet
            </button>
            {shareUrl && (
              <a
                href={shareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full border-2 border-border bg-background px-4 text-sm font-semibold"
              >
                <ExternalLink className="size-4" aria-hidden="true" />
                Open Simple Summary
              </a>
            )}
          </div>
        </Modal>
      )}

      {/* Split-screen EN | ES Exam-Room Mode */}
      {pass && (
        <Modal open={examOpen} onClose={() => setExamOpen(false)} labelledBy="exam-room-title" wide>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-primary">
                English | Spanish
              </p>
              <h2 id="exam-room-title" className="text-2xl font-extrabold tracking-tight">
                Show both languages side by side
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setExamOpen(false)}
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary"
              aria-label="Close exam-room mode"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-2 text-xs font-medium leading-relaxed text-muted-foreground">
            Spanish is a best-effort translation for the exam room. In an emergency, call 911.
          </p>
          <div className="mt-4 flex flex-col items-center gap-4">
            <PassCard data={pass} notchClassName="bg-card" initialExamMode />
          </div>
        </Modal>
      )}

      {/* No-license Desktop Clinic Handoff Modal */}
      {pass && (
        <Modal open={handoffOpen} onClose={() => setHandoffOpen(false)} labelledBy="handoff-share-title">
          <HandoffSharePanel pass={pass} onClose={() => setHandoffOpen(false)} />
        </Modal>
      )}

      <ProfileGate
        open={gateIntent !== null}
        onClose={() => setGateIntent(null)}
        initialProfile={gateIntent?.kind === 'scenario' ? null : activeProfile}
        initialDraft={gateInitialDraft}
        intentLabel={
          gateIntent?.kind === 'scenario'
            ? 'Confirm who this scenario pass is for'
            : gateIntent?.kind === 'generate'
              ? 'Confirm profile before generating the pass'
              : 'Switch profile / edit role'
        }
        confirmLabel={gateIntent?.kind === 'generate' ? 'Confirm & generate pass' : 'Confirm profile & continue'}
        onConfirm={handleProfileConfirm}
      />
      <ClinicalTransition
        key={transition?.nonce ?? 0}
        active={Boolean(transition)}
        title={transition?.title}
        steps={transition?.steps ?? []}
        onDone={finishTransition}
      />

      {/* Share Link / QR Modal */}
      {pass && (
        <Modal open={shareOpen} onClose={() => setShareOpen(false)} labelledBy="share-modal-title">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#B91C1C]">Simple Summary</p>
              <h2 id="share-modal-title" className="text-2xl font-extrabold tracking-tight">
                Share Simple Summary
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShareOpen(false)}
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary"
              aria-label="Close share dialog"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Anyone who opens this link or scans your QR code sees a standalone, clutter-free clinical summary page ready to print.
          </p>
          <div className="mt-4 flex flex-col gap-3">
            <input
              type="text"
              readOnly
              value={shareUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="h-12 w-full rounded-md border-2 border-border bg-background px-4 font-mono text-xs text-foreground outline-none"
              aria-label="Shareable pass URL"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={copyUrl}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                {copied ? <Check className="size-4" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />}
                {copied ? 'Link Copied!' : 'Copy Clean Link'}
              </button>
              {shareUrl && (
                <a
                  href={shareUrl}
                  className="flex h-12 items-center justify-center gap-1.5 rounded-full border-2 border-border px-4 text-sm font-semibold"
                >
                  <ExternalLink className="size-4" aria-hidden="true" />
                  Preview
                </a>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
