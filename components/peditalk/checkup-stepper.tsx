'use client'

import { useEffect, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  Check,
  Download,
  ExternalLink,
  Maximize2,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Share2,
  ShieldAlert,
  UserRound,
  X,
} from 'lucide-react'
import { buildShareUrl, getUrgencyMeta, useOrigin } from '@/lib/share-link'
import {
  COURSE_OPTIONS,
  getAllConcerns,
  hasHighRiskFlag,
  RED_FLAG_OPTIONS,
  SYMPTOM_PROMPT_CHIPS,
  VISIT_GOALS,
} from '@/lib/pass-types'
import { concerns, durations, questions } from '@/lib/peditalk-data'
import { useSavedPasses } from '@/lib/saved-passes'
import { useProfile } from '@/lib/session'
import { downloadPassPng, passToText } from '@/lib/pass-export'
import { PassCard, type PassData, type Relationship } from './pass-card'
import { usePrintPass } from './print-provider'
import { Modal } from './modal'
import { cn } from '@/lib/utils'

const spring = { type: 'spring', stiffness: 360, damping: 32 } as const
const relationships: Relationship[] = ['Self / Teen', 'Child', 'Family Member']
const stepLabels = ['Patient', 'Symptoms', 'Context', 'Urgency & Ask']

function makePassId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(4))
  return 'PT-' + Array.from(bytes, (b) => chars[b % chars.length]).join('')
}

function defaultRelationshipForRole(role?: string): Relationship {
  if (role === 'parent') return 'Child'
  return 'Self / Teen'
}

export function CheckupStepper() {
  const profile = useProfile()
  const origin = useOrigin()
  const { save, isSaved } = useSavedPasses()
  const { printPass } = usePrintPass()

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

  useEffect(() => {
    if (!profile) return
    setPatientName((current) => current || profile.name)
    setRelationship((current) => (current === 'Self / Teen' ? defaultRelationshipForRole(profile.role) : current))
  }, [profile])

  const selectedLabels = concerns.filter((c) => selectedIds.includes(c.id)).map((c) => c.label)
  const selectedDuration = durations.find((d) => d.id === durationId)
  const urgency = getUrgencyMeta(severity, redFlags)
  const flagged = hasHighRiskFlag(redFlags)
  const saved = pass ? isSaved(pass.passId) : false
  const shareUrl = pass && origin ? buildShareUrl(pass, origin) : ''
  const totalSelectedSymptoms = selectedLabels.length + customSymptoms.length

  const goTo = (nextStep: number) => {
    setError(null)
    setDirection(nextStep > step ? 1 : -1)
    setStep(nextStep)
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

  const generatePass = () => {
    if (!selectedDuration) {
      goTo(2)
      return
    }
    if (!question.trim()) {
      setError('Add a priority question for the doctor (or tap one of the quick starters below).')
      return
    }

    const now = new Date()
    const primary = selectedLabels[0] || customSymptoms[0] || 'Custom concern'
    const created: PassData = {
      patientName: patientName.trim(),
      age: age.trim(),
      weight: weight.trim(),
      relationship,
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
      allergies: allergies.trim(),
      visitGoal,
      question: question.trim(),
      extraQuestion: extraQuestion.trim(),
      passId: pass?.passId || makePassId(),
      date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    }
    setPass(created)
    save(created)
    setError(null)
    setDirection(1)
    setStep(4)
  }

  const reset = () => {
    setDirection(-1)
    setPatientName(profile?.name || '')
    setAge('')
    setWeight('')
    setRelationship(defaultRelationshipForRole(profile?.role))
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
    setAllergies('')
    setSeverity(4)
    setVisitGoal('')
    setQuestion('')
    setExtraQuestion('')
    setPass(null)
    setError(null)
    setCopied(false)
    setDoctorViewOpen(false)
    setShareOpen(false)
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

  const done = step >= 4

  return (
    <div className="relative mx-auto w-full max-w-4xl overflow-hidden rounded-[2rem] border border-border bg-card shadow-xl shadow-foreground/5">
      {/* Progress bar */}
      <div className="flex items-center gap-4 border-b border-border/70 bg-secondary/25 px-5 py-4 sm:px-8 sm:py-5">
        <motion.button
          type="button"
          onClick={done ? () => goTo(3) : () => goTo(Math.max(0, step - 1))}
          disabled={step === 0}
          whileTap={{ scale: 0.9 }}
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card text-foreground shadow-sm ring-1 ring-border transition-opacity disabled:pointer-events-none disabled:opacity-0"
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
          aria-label="Checkup Pass progress"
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

      {/* Step Body */}
      <div className="relative px-5 pb-7 pt-6 sm:px-8 sm:pb-9 sm:pt-8">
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
                  Give your doctor the essentials upfront — including optional weight for accurate pediatric dosing.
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
                    className="h-13 rounded-2xl border-2 border-border bg-background px-4 text-base font-medium outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  Age
                  <input
                    type="text"
                    value={age}
                    onChange={(e) => setAge(e.target.value.slice(0, 14))}
                    placeholder="e.g., 16"
                    className="h-13 rounded-2xl border-2 border-border bg-background px-4 text-base font-medium outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary"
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
                    className="h-13 rounded-2xl border-2 border-border bg-background px-4 text-base font-medium outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary"
                  />
                </label>
              </div>

              <fieldset className="flex flex-col gap-2">
                <legend className="text-sm font-bold">Relationship</legend>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {relationships.map((rel) => {
                    const selected = relationship === rel
                    return (
                      <motion.button
                        key={rel}
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setRelationship(rel)}
                        aria-pressed={selected}
                        className={cn(
                          'flex h-13 items-center justify-center gap-2 rounded-2xl border-2 px-4 text-sm font-bold transition-colors',
                          selected
                            ? 'border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20'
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
                <p className="rounded-2xl bg-primary/10 px-4 py-2.5 text-xs font-semibold text-primary">
                  Signed in as {profile.name} — your name is pre-filled and passes automatically save to your wallet.
                </p>
              )}

              {error && (
                <p role="alert" className="text-sm font-semibold text-coral">
                  {error}
                </p>
              )}

              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={nextFromPatient}
                className="flex h-14 items-center justify-center gap-2 rounded-full bg-foreground px-7 text-base font-semibold text-background shadow-lg shadow-foreground/15"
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
                      whileTap={{ scale: 0.96 }}
                      aria-pressed={selected}
                      className={cn(
                        'relative flex min-h-[104px] flex-col items-start justify-between gap-2.5 rounded-2xl border-2 p-3.5 text-left transition-colors',
                        selected
                          ? 'border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20'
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
              <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-dashed border-primary/35 bg-primary/[0.03] p-4">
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
                        className="inline-flex items-center gap-1.5 rounded-full bg-coral/15 px-3 py-1 text-xs font-bold text-foreground ring-1 ring-coral/35"
                      >
                        {sym}
                        <button
                          type="button"
                          onClick={() => setCustomSymptoms((prev) => prev.filter((item) => item !== sym))}
                          aria-label={`Remove ${sym}`}
                          className="rounded-full p-0.5 hover:bg-coral/25"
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
                    className="w-full resize-none rounded-2xl border-2 border-border bg-background px-4 py-3 text-base font-medium leading-relaxed outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary"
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
                <p role="alert" className="text-sm font-semibold text-coral">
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
                  whileTap={{ scale: 0.98 }}
                  onClick={nextFromSymptoms}
                  className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-foreground px-7 text-base font-semibold text-background shadow-lg shadow-foreground/15"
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
                        whileTap={{ scale: 0.96 }}
                        onClick={() => {
                          setDurationId(opt.id)
                          setError(null)
                        }}
                        aria-pressed={selected}
                        className={cn(
                          'flex flex-col items-start gap-2 rounded-2xl border-2 p-3 text-left transition-colors',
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
                          'rounded-2xl border-2 px-3 py-2.5 text-left transition-colors',
                          selected
                            ? 'border-foreground bg-foreground text-background'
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
                    className="h-12 rounded-2xl border-2 border-border bg-background px-4 text-sm font-medium outline-none focus:border-primary"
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
                    className="h-12 rounded-2xl border-2 border-border bg-background px-4 text-sm font-medium outline-none focus:border-primary"
                  />
                </label>
              </div>

              {/* Associated Symptoms / Safety Screening Checklist */}
              <div className="flex flex-col gap-2.5 rounded-2xl border border-border bg-secondary/35 p-4">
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
                              : 'border-foreground bg-foreground text-background'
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

              {/* Temp, Meds Tried, Known Allergies */}
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  Temperature
                  <input
                    type="text"
                    value={temperature}
                    onChange={(e) => setTemperature(e.target.value.slice(0, 24))}
                    placeholder="e.g., 101.2°F"
                    className="h-12 rounded-2xl border-2 border-border bg-background px-4 text-sm font-medium outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  Meds / remedies tried
                  <input
                    type="text"
                    value={medsTried}
                    onChange={(e) => setMedsTried(e.target.value.slice(0, 140))}
                    placeholder="e.g., Ibuprofen 200mg, 7 AM"
                    className="h-12 rounded-2xl border-2 border-border bg-background px-4 text-sm font-medium outline-none focus:border-primary"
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
                    className="h-12 rounded-2xl border-2 border-border bg-background px-4 text-sm font-medium outline-none focus:border-red-500"
                  />
                </label>
              </div>

              {error && (
                <p role="alert" className="text-sm font-semibold text-coral">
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
                  whileTap={{ scale: 0.98 }}
                  onClick={nextFromContext}
                  className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-foreground px-7 text-base font-semibold text-background shadow-lg shadow-foreground/15"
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
                  'flex flex-col gap-3 rounded-2xl border-2 p-5 transition-colors',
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
                      'inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-extrabold uppercase tracking-wide shadow-sm',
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
                    className="h-13 rounded-2xl border-2 border-border bg-background px-4 text-base font-medium outline-none focus:border-primary"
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
                    className="h-12 rounded-2xl border-2 border-border bg-background px-4 text-sm font-medium outline-none focus:border-primary"
                  />
                </label>
              </div>

              {error && (
                <p role="alert" className="text-sm font-semibold text-coral">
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
                  whileTap={{ scale: 0.98 }}
                  onClick={generatePass}
                  className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/25"
                >
                  Generate Detailed Checkup Pass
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
              <div className="flex flex-col items-center gap-1 text-center">
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">
                  Clinical Pass {pass.passId} · Ready for check-in
                </p>
                <h3 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  You&apos;re ready, {pass.patientName?.split(' ')[0] || 'let’s go'}.
                </h3>
                <p className="max-w-lg text-sm text-muted-foreground sm:text-base">
                  Show it full-screen, print a crisp 1-page doctor sheet with urgency highlighted, or share the clean link.
                </p>
              </div>

              <div className="w-full max-w-sm" style={{ perspective: 1200 }}>
                <motion.div
                  initial={{ rotateY: -90, rotateX: 6, y: 30, scale: 0.92, opacity: 0 }}
                  animate={{ rotateY: 0, rotateX: 0, y: 0, scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 130, damping: 16 }}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <PassCard data={pass} notchClassName="bg-card" />
                </motion.div>
              </div>

              {/* 3 primary actions */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...spring, delay: 0.25 }}
                className="grid w-full max-w-xl grid-cols-1 gap-2.5 sm:grid-cols-3"
              >
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setDoctorViewOpen(true)}
                  className="flex h-13 items-center justify-center gap-2 rounded-full bg-foreground px-4 text-sm font-semibold text-background shadow-lg shadow-foreground/15"
                >
                  <Maximize2 className="size-4 shrink-0" aria-hidden="true" />
                  Show to Doctor
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => printPass(pass)}
                  className="flex h-13 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25"
                >
                  <Printer className="size-4 shrink-0" aria-hidden="true" />
                  Print / Save PDF
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={handleShare}
                  className="flex h-13 items-center justify-center gap-2 rounded-full bg-coral px-4 text-sm font-semibold text-coral-foreground shadow-lg shadow-coral/25"
                >
                  {copied ? <Check className="size-4 shrink-0" aria-hidden="true" /> : <Share2 className="size-4 shrink-0" aria-hidden="true" />}
                  <span aria-live="polite">{copied ? 'Link Copied!' : 'Share Link / QR'}</span>
                </motion.button>
              </motion.div>

              {/* Secondary utilities */}
              <div className="flex flex-wrap items-center justify-center gap-2">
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
                  {saved ? 'Saved in browser' : 'Save to browser'}
                </button>
                <button
                  type="button"
                  onClick={() => downloadPassPng(pass)}
                  className="flex h-10 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-semibold hover:bg-secondary"
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  Save Image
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
                  New Pass
                </button>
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
                Doctor View · {pass.passId}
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
              'mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3',
              getUrgencyMeta(pass.severity, pass.redFlags).soft,
              getUrgencyMeta(pass.severity, pass.redFlags).border,
            )}
          >
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest opacity-80">Situation Urgency</p>
              <p className="text-lg font-extrabold">{getUrgencyMeta(pass.severity, pass.redFlags).label}</p>
            </div>
            <p className="max-w-[210px] text-xs font-semibold leading-snug sm:text-right">
              {getUrgencyMeta(pass.severity, pass.redFlags).hint}
            </p>
          </div>

          <dl className="mt-4 flex flex-col gap-3 text-sm">
            <div className="rounded-2xl bg-background p-4">
              <dt className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                All Presenting Concerns
              </dt>
              <dd className="mt-2 flex flex-wrap gap-1.5">
                {getAllConcerns(pass).map((item) => (
                  <span key={item} className="rounded-lg bg-primary/12 px-2.5 py-1 text-xs font-bold text-primary">
                    {item}
                  </span>
                ))}
              </dd>
              {pass.description && (
                <dd className="mt-2.5 text-pretty leading-relaxed text-foreground">{pass.description}</dd>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-background p-3.5">
                <dt className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Duration &amp; Course
                </dt>
                <dd className="mt-1 font-bold">{pass.duration}</dd>
                {pass.course && <dd className="text-xs font-semibold text-muted-foreground">{pass.course}</dd>}
              </div>
              <div className="rounded-2xl bg-background p-3.5">
                <dt className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Temp / Meds
                </dt>
                <dd className="mt-1 font-bold">{pass.temperature || 'Temp not measured'}</dd>
                <dd className="text-xs font-semibold text-muted-foreground">{pass.medsTried || 'No meds listed'}</dd>
              </div>
            </div>

            {(pass.triggers || pass.relievers) && (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-background p-3.5">
                  <dt className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Triggers / Worse
                  </dt>
                  <dd className="mt-1 font-semibold">{pass.triggers || 'None noted'}</dd>
                </div>
                <div className="rounded-2xl bg-background p-3.5">
                  <dt className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Helps / Better
                  </dt>
                  <dd className="mt-1 font-semibold">{pass.relievers || 'None noted'}</dd>
                </div>
              </div>
            )}

            <div
              className={cn(
                'rounded-2xl border p-3.5',
                pass.allergies ? 'border-red-500/40 bg-red-50 text-red-950' : 'border-border bg-background',
              )}
            >
              <dt className="font-mono text-[10px] font-bold uppercase tracking-widest opacity-75">Known Allergies</dt>
              <dd className="mt-0.5 font-extrabold">{pass.allergies || 'None reported'}</dd>
            </div>

            {pass.redFlags && pass.redFlags.length > 0 && (
              <div className="rounded-2xl bg-secondary/50 p-3.5">
                <dt className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Associated Safety Flags Checked
                </dt>
                <dd className="mt-2 flex flex-wrap gap-1.5">
                  {pass.redFlags.map((flag) => (
                    <span key={flag} className="rounded-md bg-card px-2 py-0.5 text-xs font-bold ring-1 ring-border">
                      ✓ {flag}
                    </span>
                  ))}
                </dd>
              </div>
            )}

            <div className="rounded-2xl bg-coral/15 p-4 ring-1 ring-coral/35">
              <dt className="font-mono text-[10px] font-bold uppercase tracking-widest text-coral">
                Priority Question {pass.visitGoal ? `· Goal: ${pass.visitGoal}` : ''}
              </dt>
              <dd className="mt-1 text-base font-extrabold leading-snug text-foreground">“{pass.question}”</dd>
              {pass.extraQuestion && (
                <dd className="mt-1.5 text-xs font-semibold text-foreground/85">
                  Also ask: “{pass.extraQuestion}”
                </dd>
              )}
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => printPass(pass)}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              <Printer className="size-4" aria-hidden="true" />
              Print Clean Sheet
            </button>
            {shareUrl && (
              <a
                href={shareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full border-2 border-border bg-background px-4 text-sm font-semibold"
              >
                <ExternalLink className="size-4" aria-hidden="true" />
                Open Summary Page
              </a>
            )}
          </div>
        </Modal>
      )}

      {/* Share Link / QR Modal */}
      {pass && (
        <Modal open={shareOpen} onClose={() => setShareOpen(false)} labelledBy="share-modal-title">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-coral">Shareable Report</p>
              <h2 id="share-modal-title" className="text-2xl font-extrabold tracking-tight">
                Share Pass Link / QR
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
              className="h-12 w-full rounded-2xl border-2 border-border bg-background px-4 font-mono text-xs text-foreground outline-none"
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
