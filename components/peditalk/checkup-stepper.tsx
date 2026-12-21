'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  Check,
  Download,
  ExternalLink,
  Maximize2,
  Printer,
  RotateCcw,
  Share2,
  UserRound,
  X,
} from 'lucide-react'
import { buildShareUrl, getUrgencyMeta, useOrigin } from '@/lib/share-link'
import { concerns, durations, questions } from '@/lib/peditalk-data'
import { useSavedPasses } from '@/lib/saved-passes'
import { useProfile } from '@/lib/session'
import { downloadPassPng, passToText } from '@/lib/pass-export'
import { PassCard, type PassData, type Relationship } from './pass-card'
import { Modal } from './modal'
import { cn } from '@/lib/utils'

const spring = { type: 'spring', stiffness: 360, damping: 32 } as const

const relationships: Relationship[] = ['Self / Teen', 'Child', 'Family Member']
const stepLabels = ['Patient', 'Symptoms', 'Details']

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

  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(1)

  // Step 1: Personal identity
  const [patientName, setPatientName] = useState('')
  const [age, setAge] = useState('')
  const [relationship, setRelationship] = useState<Relationship>('Self / Teen')

  // Step 2: Visual symptom category + custom description
  const [concernId, setConcernId] = useState<string>('')
  const [description, setDescription] = useState('')

  // Step 3: Duration + Urgency 1-10 slider + Priority Question
  const [durationId, setDurationId] = useState<string>('')
  const [severity, setSeverity] = useState<number>(4)
  const [question, setQuestion] = useState('')

  // Generated pass & UI states
  const [pass, setPass] = useState<PassData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [doctorViewOpen, setDoctorViewOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)

  // Pre-fill patient name & relationship from signed-in profile
  useEffect(() => {
    if (!profile) return
    setPatientName((current) => current || profile.name)
    setRelationship((current) => (current === 'Self / Teen' ? defaultRelationshipForRole(profile.role) : current))
  }, [profile])

  const selectedConcern = concerns.find((c) => c.id === concernId)
  const selectedDuration = durations.find((d) => d.id === durationId)
  const urgency = getUrgencyMeta(severity)
  const saved = pass ? isSaved(pass.passId) : false
  const shareUrl = pass && origin ? buildShareUrl(pass, origin) : ''

  const goTo = (nextStep: number) => {
    setError(null)
    setDirection(nextStep > step ? 1 : -1)
    setStep(nextStep)
  }

  const nextFromPatient = () => {
    if (patientName.trim().length < 1) {
      setError('Add a patient name (or nickname) so the card is personalized.')
      return
    }
    goTo(1)
  }

  const nextFromSymptoms = () => {
    if (!selectedConcern) {
      setError('Choose one symptom category to continue.')
      return
    }
    goTo(2)
  }

  const generatePass = () => {
    if (!selectedConcern) {
      goTo(1)
      return
    }
    if (!selectedDuration) {
      setError('Select how long this has been happening.')
      return
    }
    if (!question.trim()) {
      setError('Add a priority question for the doctor (or tap a quick starter below).')
      return
    }

    const now = new Date()
    const created: PassData = {
      patientName: patientName.trim(),
      age: age.trim(),
      relationship,
      concern: selectedConcern.label,
      description: description.trim(),
      duration: selectedDuration.label,
      severity,
      question: question.trim(),
      passId: makePassId(),
      date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    }
    setPass(created)
    save(created)
    setError(null)
    setDirection(1)
    setStep(3)
  }

  const reset = () => {
    setDirection(-1)
    setPatientName(profile?.name || '')
    setAge('')
    setRelationship(defaultRelationshipForRole(profile?.role))
    setConcernId('')
    setDescription('')
    setDurationId('')
    setSeverity(4)
    setQuestion('')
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

  const done = step >= 3

  return (
    <div className="relative mx-auto w-full max-w-3xl overflow-hidden rounded-[2rem] border border-border bg-card shadow-xl shadow-foreground/5">
      {/* Progress bar */}
      <div className="flex items-center gap-4 px-5 pt-5 sm:px-8 sm:pt-7">
        <motion.button
          type="button"
          onClick={done ? reset : () => goTo(Math.max(0, step - 1))}
          disabled={step === 0}
          whileTap={{ scale: 0.9 }}
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition-opacity disabled:pointer-events-none disabled:opacity-0"
          aria-label={done ? 'Build another pass' : 'Previous step'}
        >
          {done ? <RotateCcw className="size-4" aria-hidden="true" /> : <ArrowLeft className="size-4" aria-hidden="true" />}
        </motion.button>

        <div
          className="flex flex-1 gap-2"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={3}
          aria-valuenow={Math.min(step + (done ? 0 : 1), 3)}
          aria-label="Checkup Pass progress"
        >
          {stepLabels.map((label, i) => (
            <div key={label} className="flex flex-1 flex-col gap-1.5">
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
                  'hidden text-center font-mono text-[10px] font-semibold uppercase tracking-widest sm:block',
                  i <= step ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                {label}
              </span>
            </div>
          ))}
        </div>

        <span className="w-12 shrink-0 text-right font-mono text-sm font-semibold text-muted-foreground">
          {done ? 'Ready' : `${step + 1}/3`}
        </span>
      </div>

      {/* Step Body */}
      <div className="relative px-5 pb-6 pt-6 sm:px-8 sm:pb-8 sm:pt-7">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          {step === 0 && (
            <motion.div
              key="step-patient"
              custom={direction}
              variants={{
                enter: (d: number) => ({ x: d * 48, opacity: 0 }),
                center: { x: 0, opacity: 1 },
                exit: (d: number) => ({ x: d * -48, opacity: 0 }),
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
                  Personalize your Checkup Pass so your doctor sees who it&apos;s for at a glance.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-[1.5fr_0.7fr]">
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
                    inputMode="numeric"
                    value={age}
                    onChange={(e) => setAge(e.target.value.replace(/[^0-9a-zA-Z\s]/g, '').slice(0, 12))}
                    placeholder="e.g., 16"
                    className="h-13 rounded-2xl border-2 border-border bg-background px-4 text-base font-medium outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary"
                  />
                </label>
              </div>

              <fieldset className="flex flex-col gap-2">
                <legend className="text-sm font-bold">Relationship</legend>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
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
                  Signed in as {profile.name} — your name is pre-filled and this pass will save to your wallet.
                </p>
              )}

              {error && (
                <p role="alert" className="text-sm font-semibold text-coral">
                  {error}
                </p>
              )}

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={nextFromPatient}
                className="flex h-14 items-center justify-center gap-2 rounded-full bg-foreground px-7 text-base font-semibold text-background shadow-lg shadow-foreground/15"
              >
                Next: Pick symptoms
                <ArrowRight className="size-4" aria-hidden="true" />
              </motion.button>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step-symptoms"
              custom={direction}
              variants={{
                enter: (d: number) => ({ x: d * 48, opacity: 0 }),
                center: { x: 0, opacity: 1 },
                exit: (d: number) => ({ x: d * -48, opacity: 0 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={spring}
              className="flex flex-col gap-6"
            >
              <div className="flex flex-col gap-1">
                <h3 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
                  What&apos;s going on?
                </h3>
                <p className="text-base text-muted-foreground">
                  Tap the closest category, then add details in your own words.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {concerns.map((opt, i) => {
                  const selected = concernId === opt.id
                  const Icon = opt.icon
                  return (
                    <motion.button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setConcernId(opt.id)
                        setError(null)
                      }}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ ...spring, delay: 0.025 * i }}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      aria-pressed={selected}
                      className={cn(
                        'flex min-h-[104px] flex-col items-start justify-between gap-3 rounded-2xl border-2 p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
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

              <label className="flex flex-col gap-1.5 text-sm font-bold">
                <span>Describe exactly what happened / specific symptoms in your own words</span>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value.slice(0, 420))}
                  rows={3}
                  placeholder="e.g., Twisted my left ankle during soccer yesterday. Swelled up on the outside and hurts when I put weight on it."
                  className="w-full resize-none rounded-2xl border-2 border-border bg-background px-4 py-3 text-base font-medium leading-relaxed outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary"
                />
                <span className="flex justify-between text-xs font-medium text-muted-foreground">
                  <span>Optional, but super helpful for your doctor.</span>
                  <span className="font-mono">{`${description.length}/420`}</span>
                </span>
              </label>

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
                  whileTap={{ scale: 0.97 }}
                  onClick={nextFromSymptoms}
                  className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-foreground px-7 text-base font-semibold text-background shadow-lg shadow-foreground/15"
                >
                  Next: Duration &amp; urgency
                  <ArrowRight className="size-4" aria-hidden="true" />
                </motion.button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-details"
              custom={direction}
              variants={{
                enter: (d: number) => ({ x: d * 48, opacity: 0 }),
                center: { x: 0, opacity: 1 },
                exit: (d: number) => ({ x: d * -48, opacity: 0 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={spring}
              className="flex flex-col gap-6"
            >
              <div className="flex flex-col gap-1">
                <h3 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Timeline, urgency &amp; priority question
                </h3>
                <p className="text-base text-muted-foreground">
                  Give your pediatrician context before the 15-minute clock starts.
                </p>
              </div>

              {/* Duration Selector */}
              <fieldset className="flex flex-col gap-2">
                <legend className="text-sm font-bold">How long has this been happening?</legend>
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

              {/* Urgency / Impact Slider (1-10) */}
              <div className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="urgency-slider" className="text-sm font-bold">
                    Urgency / Impact Level (1–10)
                  </label>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold uppercase tracking-wide',
                      urgency.pill,
                    )}
                  >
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
                  className="h-2.5 w-full cursor-pointer appearance-none rounded-full bg-secondary"
                />
                <div className="flex justify-between font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  <span className="text-primary">1–3 Low</span>
                  <span className="text-amber-700">4–7 Moderate</span>
                  <span className="text-red-600">8–10 High</span>
                </div>
                <p className="text-xs font-medium text-muted-foreground">{urgency.hint}</p>
              </div>

              {/* Priority Question Input */}
              <div className="flex flex-col gap-2">
                <label className="flex flex-col gap-1.5 text-sm font-bold">
                  Priority Question for the Doctor
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => {
                      setQuestion(e.target.value.slice(0, 180))
                      setError(null)
                    }}
                    placeholder="e.g., Could this involve a growth plate, and when can I play again?"
                    className="h-13 rounded-2xl border-2 border-border bg-background px-4 text-base font-medium outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary"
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
                  whileTap={{ scale: 0.97 }}
                  onClick={generatePass}
                  className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/25"
                >
                  Generate my Checkup Pass
                  <Check className="size-4" aria-hidden="true" />
                </motion.button>
              </div>
            </motion.div>
          )}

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
                  Pass {pass.passId} ready
                </p>
                <h3 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  You&apos;re ready, {pass.patientName?.split(' ')[0] || 'let’s go'}.
                </h3>
                <p className="text-base text-muted-foreground">
                  Show this card at check-in or share the clean clinical link.
                </p>
              </div>

              <div className="w-full max-w-sm" style={{ perspective: 1200 }}>
                <motion.div
                  initial={{ rotateY: -90, rotateX: 8, y: 36, scale: 0.9, opacity: 0 }}
                  animate={{ rotateY: 0, rotateX: 0, y: 0, scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 130, damping: 16 }}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <PassCard data={pass} notchClassName="bg-card" />
                </motion.div>
              </div>

              {/* Two primary action buttons */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...spring, delay: 0.35 }}
                className="flex w-full max-w-md flex-col gap-3 sm:flex-row"
              >
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setDoctorViewOpen(true)}
                  className="flex h-13 flex-1 items-center justify-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background shadow-lg shadow-foreground/15"
                >
                  <Maximize2 className="size-4 shrink-0" aria-hidden="true" />
                  Show to Doctor (Full-Screen Card)
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={handleShare}
                  className="flex h-13 flex-1 items-center justify-center gap-2 rounded-full bg-coral px-5 text-sm font-semibold text-coral-foreground shadow-lg shadow-coral/25"
                >
                  {copied ? <Check className="size-4 shrink-0" aria-hidden="true" /> : <Share2 className="size-4 shrink-0" aria-hidden="true" />}
                  <span aria-live="polite">{copied ? 'Link copied!' : 'Share Pass Link / QR'}</span>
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
                  Save Pass Image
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
              'mt-5 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3',
              getUrgencyMeta(pass.severity).soft,
            )}
          >
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest opacity-80">
                Situation Urgency
              </p>
              <p className="text-lg font-extrabold">{getUrgencyMeta(pass.severity).label}</p>
            </div>
            <p className="max-w-[190px] text-right text-xs font-semibold leading-snug">
              {getUrgencyMeta(pass.severity).hint}
            </p>
          </div>

          <dl className="mt-4 flex flex-col gap-3">
            <div className="rounded-2xl bg-background p-4">
              <dt className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                What Happened · Primary Issue
              </dt>
              <dd className="mt-1 text-lg font-extrabold">{pass.concern}</dd>
              {pass.description && (
                <dd className="mt-1.5 text-pretty text-sm leading-relaxed text-foreground/90">
                  {pass.description}
                </dd>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-background p-4">
                <dt className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Duration
                </dt>
                <dd className="mt-1 text-base font-bold">{pass.duration}</dd>
              </div>
              <div className="rounded-2xl bg-background p-4">
                <dt className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Pass ID
                </dt>
                <dd className="mt-1 font-mono text-base font-bold">{pass.passId}</dd>
              </div>
            </div>
            <div className="rounded-2xl bg-coral/15 p-4 ring-1 ring-coral/30">
              <dt className="font-mono text-[10px] font-bold uppercase tracking-widest text-coral">
                Priority Question for the Doctor
              </dt>
              <dd className="mt-1 text-pretty text-base font-bold leading-snug text-foreground">
                {pass.question}
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-foreground px-4 text-sm font-semibold text-background"
            >
              <Printer className="size-4" aria-hidden="true" />
              Print / Save PDF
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
            Anyone who opens this link or scans your pass QR sees a standalone, clutter-free clinical summary page.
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
