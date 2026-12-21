'use client'

import { useState } from 'react'
import { motion } from 'motion/react'
import { Droplets, Flame, Moon } from 'lucide-react'
import { AnimatedNumber } from './animated-number'
import { Tilt } from './tilt'
import { ageBands, type AgeBand } from '@/lib/peditalk-data'
import { SPRING } from '@/lib/motion'
import { useWellness } from '@/lib/progress'
import { cn } from '@/lib/utils'

function Ring({ water, waterGoal, sleep, sleepGoal }: { water: number; waterGoal: number; sleep: number; sleepGoal: number }) {
  const size = 168
  const center = size / 2
  const rings = [
    { radius: 70, pct: Math.min(1, water / waterGoal), color: '#059669' },
    { radius: 52, pct: Math.min(1, sleep / sleepGoal), color: '#F97316' },
  ]

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="size-40" aria-hidden="true">
      {rings.map((ring) => {
        const length = 2 * Math.PI * ring.radius
        return (
          <g key={ring.radius}>
            <circle cx={center} cy={center} r={ring.radius} fill="none" stroke="#E7E1D8" strokeWidth="10" />
            <motion.circle
              cx={center}
              cy={center}
              r={ring.radius}
              fill="none"
              stroke={ring.color}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={length}
              initial={false}
              animate={{ strokeDashoffset: length * (1 - ring.pct) }}
              transition={SPRING}
              transform={`rotate(-90 ${center} ${center})`}
            />
          </g>
        )
      })}
    </svg>
  )
}

function Stepper({
  label,
  value,
  onChange,
  step,
  max,
  suffix,
}: {
  label: string
  value: number
  onChange: (value: number) => void
  step: number
  max: number
  suffix: string
}) {
  return (
    <div className="flex flex-1 flex-col items-center gap-2">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</p>
      <div className="flex items-center gap-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => onChange(Math.max(0, Number((value - step).toFixed(1))))}
          className="flex size-9 items-center justify-center rounded-full bg-card text-lg font-bold"
          aria-label={`Decrease ${label}`}
        >
          −
        </motion.button>
        <span className="min-w-14 text-center text-lg font-extrabold tabular-nums">
          {value}
          <span className="ml-0.5 text-xs font-semibold text-muted-foreground">{suffix}</span>
        </span>
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => onChange(Math.min(max, Number((value + step).toFixed(1))))}
          className="flex size-9 items-center justify-center rounded-full bg-card text-lg font-bold"
          aria-label={`Increase ${label}`}
        >
          +
        </motion.button>
      </div>
    </div>
  )
}

export function VitalsCard() {
  const [bandId, setBandId] = useState<AgeBand['id']>('teen')
  const band = ageBands.find((item) => item.id === bandId) ?? ageBands[2]
  const wellness = useWellness()
  const infant = band.id === 'infant'
  const waterGoal = infant ? 1 : 8

  return (
    <Tilt max={5} className="mx-auto w-full max-w-5xl">
      <div className="grid overflow-hidden rounded-[2rem] border border-border bg-card shadow-xl shadow-foreground/5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="flex flex-col gap-6 p-6 sm:p-8">
          <div className="relative grid grid-cols-3 rounded-full bg-secondary p-1" role="tablist" aria-label="Age band">
            {ageBands.map((item) => {
              const selected = item.id === band.id
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setBandId(item.id)}
                  className={cn(
                    'relative h-11 rounded-full text-sm font-semibold',
                    selected ? 'text-foreground' : 'text-muted-foreground',
                  )}
                >
                  {selected ? (
                    <motion.span layoutId="age-pill" className="absolute inset-0 rounded-full bg-card shadow-sm" transition={SPRING} />
                  ) : null}
                  <span className="relative">{item.label}</span>
                </button>
              )
            })}
          </div>
          <p className="text-center text-sm font-semibold text-muted-foreground">{band.range}</p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Resting heart', value: band.heart, unit: 'bpm', range: band.heartRange },
              { label: 'Breathing', value: band.breath, unit: '/min', range: band.breathRange },
              { label: 'Sleep target', value: band.sleep, unit: 'hrs', range: band.sleepRange },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col gap-1 rounded-3xl bg-background px-2 py-4 text-center sm:px-3">
                <p className="text-3xl font-extrabold tracking-tight text-primary sm:text-5xl">
                  <AnimatedNumber value={stat.value} />
                </p>
                <p className="text-xs font-semibold text-muted-foreground">{stat.unit}</p>
                <p className="text-sm font-bold leading-tight">{stat.label}</p>
                <p className="font-mono text-[11px] text-muted-foreground">{stat.range}</p>
              </div>
            ))}
          </div>
          <p className="text-pretty text-center text-xs leading-relaxed text-muted-foreground">
            Typical published ranges for learning. Your pediatrician reads the whole picture, not one number.
          </p>
        </div>

        <div className="flex flex-col items-center gap-4 bg-secondary/50 p-6 sm:p-8">
          <div className="relative">
            <Ring water={wellness.water} waterGoal={waterGoal} sleep={wellness.sleep} sleepGoal={band.sleep} />
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <Flame className={cn('size-4', wellness.streak > 0 ? 'text-coral' : 'text-muted-foreground')} aria-hidden="true" />
              <p className="text-lg font-extrabold tabular-nums">{wellness.streak}</p>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">day streak</p>
            </div>
          </div>
          <div className="flex w-full gap-3">
            {infant ? (
              <div className="flex flex-1 flex-col items-center gap-2">
                <p className="flex items-center gap-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  <Droplets className="size-3.5 text-primary" aria-hidden="true" />
                  Feeds
                </p>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  aria-pressed={wellness.water > 0}
                  onClick={() => wellness.setWater(wellness.water > 0 ? 0 : 1)}
                  className={cn(
                    'h-10 rounded-full px-4 text-sm font-semibold',
                    wellness.water > 0 ? 'bg-primary text-primary-foreground' : 'bg-card',
                  )}
                >
                  {wellness.water > 0 ? 'On track' : 'Log feeds'}
                </motion.button>
              </div>
            ) : (
              <Stepper label="Water" value={wellness.water} onChange={wellness.setWater} step={1} max={8} suffix="gl" />
            )}
            <Stepper
              label="Sleep"
              value={wellness.sleep}
              onChange={wellness.setSleep}
              step={0.5}
              max={16}
              suffix="h"
            />
          </div>
          <p className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
            {infant ? 'Feeds' : 'Hydration'}
            <Moon className="size-3.5 text-coral" aria-hidden="true" />
            Sleep vs {band.sleep}h
          </p>
        </div>
      </div>
    </Tilt>
  )
}
