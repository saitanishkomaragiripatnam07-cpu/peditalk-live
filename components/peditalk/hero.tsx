'use client'

import { useEffect, useState, type PointerEvent } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { ArrowDown, HeartPulse, Lock, ShieldCheck, Sparkles } from 'lucide-react'
import { PassCard } from './pass-card'
import { useAppNav } from './navigation-context'
import { SAMPLE_PASS as sample, makeSamplePass } from '@/lib/sample-pass'
import { useLang, b } from '@/lib/i18n'

const spring = { type: 'spring', stiffness: 200, damping: 24 } as const

const headline = ['Walk', 'into', 'your', 'next', 'checkup']

function EcgLine() {
  const reduce = useReducedMotion()
  return (
    <svg viewBox="0 0 1200 120" className="h-16 w-full text-primary sm:h-20" fill="none" aria-hidden="true">
      <path d="M0 60H1200" stroke="currentColor" strokeOpacity="0.12" strokeWidth="2" />
      <motion.path
        d="M0 60H260L290 60L310 22L340 100L365 40L385 60H640L670 60L690 18L720 104L745 36L765 60H1200"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={reduce ? { pathLength: 1, opacity: 1 } : { pathLength: [0, 1, 1], opacity: [1, 1, 0] }}
        transition={reduce ? { duration: 0 } : { duration: 3.2, ease: 'easeInOut', repeat: Infinity, times: [0, 0.75, 1] }}
      />
    </svg>
  )
}

function LiveHeartRate() {
  const [bpm, setBpm] = useState(82)
  useEffect(() => {
    const id = setInterval(() => setBpm(78 + Math.round(Math.random() * 8)), 1400)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="font-mono text-lg font-bold tabular-nums">
      {bpm}
      <span className="ml-1 text-xs font-semibold text-muted-foreground">bpm</span>
    </span>
  )
}

function FloatingChip({
  children,
  className,
  delay,
  floatY = 8,
}: {
  children: React.ReactNode
  className: string
  delay: number
  floatY?: number
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ ...spring, delay }}
      className={`absolute z-20 ${className}`}
    >
      <motion.div
        animate={reduce ? undefined : { y: [0, -floatY, 0] }}
        transition={{ duration: 4 + delay, repeat: Infinity, ease: 'easeInOut' }}
        className="flex items-center gap-3 rounded-2xl border border-border bg-card/90 px-4 py-3 shadow-xl shadow-foreground/10 backdrop-blur-xl"
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

function TiltCard() {
  const reduce = useReducedMotion()
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const sx = useSpring(px, { stiffness: 150, damping: 18 })
  const sy = useSpring(py, { stiffness: 150, damping: 18 })
  const rotateY = useTransform(sx, [0, 1], [-14, 14])
  const rotateX = useTransform(sy, [0, 1], [12, -12])
  const glare = useTransform(
    [sx, sy],
    ([x, y]) =>
      `radial-gradient(circle at ${(x as number) * 100}% ${(y as number) * 100}%, rgba(255,255,255,0.35), transparent 55%)`,
  )

  function onMove(e: PointerEvent<HTMLDivElement>) {
    if (reduce) return
    const r = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width)
    py.set((e.clientY - r.top) / r.height)
  }
  function onLeave() {
    px.set(0.5)
    py.set(0.5)
  }

  return (
    <div
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative flex w-full max-w-sm justify-center"
      style={{ perspective: 1200 }}
    >
      <motion.div
        initial={{ opacity: 0, rotate: 0, y: 40 }}
        animate={{ opacity: 1, rotate: 7, y: 0 }}
        transition={{ ...spring, delay: 0.5 }}
        className="absolute inset-x-8 top-6 bottom-2 rounded-3xl bg-coral"
        aria-hidden="true"
      />
      <motion.div
        initial={{ opacity: 0, rotateY: -90, y: 40 }}
        animate={{ opacity: 1, rotateY: 0, y: 0 }}
        transition={{ type: 'spring', stiffness: 110, damping: 15, delay: 0.6 }}
        className="relative w-full"
      >
        <motion.div style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }} className="relative w-full">
          <PassCard data={sample} />
          <motion.div
            className="pointer-events-none absolute inset-0 rounded-3xl"
            style={{ background: glare }}
            aria-hidden="true"
          />
        </motion.div>
      </motion.div>
    </div>
  )
}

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
    <section className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(var(--border)_1.2px,transparent_1.2px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center gap-14 px-5 pb-10 pt-10 lg:flex-row lg:gap-12 lg:pt-16">
        <div className="flex flex-1 flex-col items-center gap-6 text-center lg:items-start lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={spring}
            className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-primary" />
            </span>
            Pediatric visit prep
            <span className="text-muted-foreground">·</span>
            <span className="font-mono text-muted-foreground">v2.6</span>
          </motion.div>

          <h1 className="text-balance text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            {headline.map((w, i) => (
              <motion.span
                key={w}
                initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ ...spring, delay: 0.08 + i * 0.06 }}
                className="mr-[0.25em] inline-block"
              >
                {w}
              </motion.span>
            ))}
            <motion.span
              initial={{ opacity: 0, scale: 0.6, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 14, delay: 0.45 }}
              className="mr-[0.25em] inline-block text-primary"
            >
              ready
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ ...spring, delay: 0.55 }}
              className="inline-block"
            >
              {b(lang, 'in 30 seconds.', 'en 30 segundos.')}
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: 0.65 }}
            className="max-w-lg text-pretty text-lg leading-relaxed text-muted-foreground"
          >
            {b(
              lang,
              'Log multiple symptoms (or type any unlisted issue), meds, allergies, safety flags, and urgency — and print a crisp 1-page doctor sheet in under a minute.',
              'Anota varios síntomas (o escribe cualquiera no listado), medicamentos, alergias, señales de seguridad y urgencia — e imprime una hoja clara de 1 página en menos de un minuto.',
            )}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: 0.75 }}
            className="flex flex-wrap items-center justify-center gap-3"
          >
            <motion.a
              href="#pass"
              onClick={(e) => {
                e.preventDefault()
                navigate('pass')
              }}
              whileTap={{ scale: 0.95 }}
              whileHover={{ y: -3, scale: 1.02 }}
              className="group flex h-14 items-center gap-2 rounded-full bg-foreground px-7 text-base font-semibold text-background shadow-lg shadow-foreground/20"
            >
              Make my pass
              <ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
            </motion.a>
            <motion.a
              href="#guide"
              onClick={(e) => {
                e.preventDefault()
                navigate('learn')
              }}
              whileTap={{ scale: 0.95 }}
              whileHover={{ y: -3 }}
              className="flex h-14 items-center rounded-full border-2 border-border bg-card px-7 text-base font-semibold"
            >
              {b(lang, 'Explore the body guide', 'Explorar la guía del cuerpo')}
            </motion.a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: 0.82 }}
            className="flex flex-wrap items-center justify-center gap-2 lg:justify-start"
          >
            <button
              type="button"
              onClick={loadSample}
              aria-pressed={sampleOn}
              className="flex h-11 items-center gap-2 rounded-full border-2 border-dashed border-primary/45 bg-primary/5 px-4 text-sm font-bold text-primary transition-colors hover:bg-primary/10"
            >
              {sampleOn
                ? b(lang, 'Sample loaded — opening pass…', 'Ejemplo cargado — abriendo pase…')
                : b(lang, 'Try sample (Maya Patel)', 'Probar ejemplo (Maya Patel)')}
            </button>
            <span className="text-xs font-medium text-muted-foreground">
              {b(lang, 'Guest Mode · nothing leaves this device', 'Modo invitado · nada sale de este dispositivo')}
            </span>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.95 }}
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm font-medium text-muted-foreground lg:justify-start"
          >
            <li className="flex items-center gap-1.5">
              <Lock className="size-4 text-primary" aria-hidden="true" />
              Stored on your device
            </li>
            <li className="flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
              Multi-symptom + custom issues
            </li>
            <li className="flex items-center gap-1.5">
              <Sparkles className="size-4 text-coral" aria-hidden="true" />
              1-page printable MD sheet
            </li>
          </motion.ul>
        </div>

        <div id="tour-pass" className="relative flex w-full flex-1 justify-center py-6">
          <TiltCard />
          <FloatingChip className="-left-2 top-[42%] sm:left-0 lg:-left-8" delay={1}>
            <span className="flex size-9 items-center justify-center rounded-xl bg-coral/15 text-coral">
              <HeartPulse className="size-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Resting</span>
              <LiveHeartRate />
            </span>
          </FloatingChip>
          <FloatingChip className="-right-2 bottom-24 sm:right-0 lg:-right-4" delay={1.2} floatY={10}>
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-bold">Pass ready</span>
              <span className="text-xs text-muted-foreground">Urgency 6/10 · Ready</span>
            </span>
          </FloatingChip>
        </div>
      </div>
      <div className="relative mx-auto max-w-6xl px-5 pb-6">
        <EcgLine />
      </div>
    </section>
  )
}
