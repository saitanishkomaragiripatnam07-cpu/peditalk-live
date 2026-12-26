'use client'

import { useEffect, useState, type PointerEvent } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { ArrowRight, HeartPulse, Sparkles } from 'lucide-react'
import { PassCard } from './pass-card'
import { useAppNav } from './navigation-context'
import { SAMPLE_PASS as sample, makeSamplePass } from '@/lib/sample-pass'
import { useLang, b } from '@/lib/i18n'

const spring = { type: 'spring', stiffness: 200, damping: 24 } as const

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
    <span className="font-mono text-base font-bold tabular-nums">
      {bpm}
      <span className="ml-1 text-[10px] font-semibold text-muted-foreground">bpm</span>
    </span>
  )
}

function TiltCard() {
  const reduce = useReducedMotion()
  const { lang } = useLang()
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const sx = useSpring(px, { stiffness: 150, damping: 18 })
  const sy = useSpring(py, { stiffness: 150, damping: 18 })
  const rotateY = useTransform(sx, [0, 1], [-14, 14])
  const rotateX = useTransform(sy, [0, 1], [12, -12])
  const glare = useTransform(
    [sx, sy],
    ([x, y]) => `radial-gradient(circle at ${(x as number) * 100}% ${(y as number) * 100}%, rgba(255,255,255,0.35), transparent 55%)`,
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
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className="relative flex w-full justify-center"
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
            <motion.div className="pointer-events-none absolute inset-0 rounded-3xl" style={{ background: glare }} aria-hidden="true" />
          </motion.div>
        </motion.div>
      </div>

      {/* Anchored status badges. They stay inside this container, below the card, never over the QR or header. */}
      <div className="grid grid-cols-2 gap-2">
        <div className="flex items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2.5 shadow-sm">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-coral/15 text-coral">
            <HeartPulse className="size-4" aria-hidden="true" />
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              {b(lang, 'Resting', 'Reposo')}
            </span>
            <LiveHeartRate />
          </span>
        </div>
        <div className="flex items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2.5 shadow-sm">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="text-xs font-bold">{b(lang, 'Pass ready', 'Pase listo')}</span>
            <span className="truncate text-[10px] text-muted-foreground">
              {b(lang, 'Urgency 6/10', 'Urgencia 6/10')}
            </span>
          </span>
        </div>
      </div>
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
    <section className="relative overflow-hidden bg-[#FAF8F5] pt-6 lg:pt-10">
      <div
        className="pointer-events-none absolute -right-40 -top-52 size-[42rem] rounded-full bg-[radial-gradient(circle,rgba(5,150,105,0.10)_0%,rgba(5,150,105,0)_70%)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center gap-10 px-5 pb-10 pt-6 lg:flex-row lg:gap-14 lg:pb-14 lg:pt-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring}
          className="flex flex-1 flex-col items-center gap-5 text-center lg:items-start lg:text-left"
        >
          <h1 className="text-balance text-5xl font-extrabold leading-[1.03] tracking-tight sm:text-6xl lg:text-7xl">
            {b(lang, 'Visit prep, made calm.', 'La visita, con calma.')}
          </h1>

          <p className="max-w-md text-pretty text-lg leading-relaxed text-muted-foreground">
            {b(
              lang,
              'Plain notes for your child’s visit, saved on this device.',
              'Notas claras para la visita de tu hijo, guardadas en este dispositivo.',
            )}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 lg:justify-start">
            <motion.button
              type="button"
              onClick={() => navigate('pass')}
              whileTap={{ scale: 0.95 }}
              whileHover={{ y: -3, scale: 1.02 }}
              className="group flex h-14 items-center gap-2 rounded-full bg-foreground px-7 text-base font-semibold text-background shadow-lg shadow-foreground/20"
            >
              {b(lang, 'Start Check-In', 'Iniciar registro')}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </motion.button>
            <button
              type="button"
              onClick={loadSample}
              aria-pressed={sampleOn}
              className="text-base font-bold text-primary underline underline-offset-4 hover:text-primary/80"
            >
              {sampleOn
                ? b(lang, 'Opening sample…', 'Abriendo ejemplo…')
                : b(lang, 'Try Sample', 'Probar ejemplo')}
            </button>
          </div>
        </motion.div>

        <div id="tour-pass" className="relative flex w-full flex-1 justify-center py-6">
          <TiltCard />
        </div>
      </div>
      <div className="relative mx-auto max-w-6xl px-5 pb-6">
        <EcgLine />
      </div>
    </section>
  )
}
