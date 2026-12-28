'use client'

import { useState } from 'react'
import { motion } from 'motion/react'
import { Activity, AlertTriangle, BookOpen, ClipboardPlus, Droplets, Flame, Moon, Thermometer, Wind, type LucideIcon } from 'lucide-react'
import { AnimatedNumber } from './animated-number'
import { Tilt } from './tilt'
import { ageBands, type AgeBand } from '@/lib/peditalk-data'
import { SPRING } from '@/lib/motion'
import { useWellness } from '@/lib/progress'
import { toCelsius, toFahrenheit } from '@/lib/clinical'
import { useAppNav } from './navigation-context'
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

type RangeStatus = 'low' | 'in' | 'high'

function evaluate(value: number | null, min: number, max: number): RangeStatus | null {
  if (value === null) return null
  if (value < min) return 'low'
  if (value > max) return 'high'
  return 'in'
}

function ReadingBar({
  label,
  unit,
  min,
  max,
  value,
  icon: Icon,
}: {
  label: string
  unit: string
  min: number
  max: number
  value: number | null
  icon: LucideIcon
}) {
  const status = evaluate(value, min, max)
  const span = max - min
  const lo = min - span * 0.45
  const hi = max + span * 0.45
  const toPct = (n: number) => Math.min(100, Math.max(0, ((n - lo) / (hi - lo)) * 100))
  const zoneLeft = toPct(min)
  const zoneWidth = toPct(max) - zoneLeft
  const marker = value !== null ? toPct(value) : null

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-sm font-bold">
          <Icon className="size-4 text-primary" aria-hidden="true" />
          {label}
        </p>
        <p className="font-mono text-xs font-bold text-muted-foreground">
          Typical {min}–{max} {unit}
          {value !== null ? (
            <span
              className={cn(
                'ml-2 rounded-full px-2 py-0.5',
                status === 'in' && 'bg-primary/12 text-primary',
                status === 'low' && 'bg-amber-100 text-amber-900',
                status === 'high' && 'bg-red-100 text-red-800',
              )}
            >
              Yours {value} {unit} · {status === 'in' ? 'in range' : status === 'high' ? 'above range' : 'below range'}
            </span>
          ) : null}
        </p>
      </div>
      <div className="relative h-7 rounded-full bg-secondary">
        <div
          className="absolute inset-y-1 rounded-full bg-primary/20 ring-1 ring-primary/30"
          style={{ left: `${zoneLeft}%`, width: `${zoneWidth}%` }}
          aria-hidden="true"
        />
        {marker !== null ? (
          <motion.div
            layout
            className={cn(
              'absolute top-1/2 flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-card shadow-md',
              status === 'in' ? 'bg-primary' : status === 'low' ? 'bg-amber-500' : 'bg-red-600',
            )}
            style={{ left: `${marker}%` }}
            aria-hidden="true"
          >
            <span className="size-1.5 rounded-full bg-white" />
          </motion.div>
        ) : null}
      </div>
    </div>
  )
}

function NumberField({
  label,
  unit,
  value,
  onChange,
  placeholder,
}: {
  label: string
  unit: string
  value: string
  onChange: (value: string) => void
  placeholder: string
}) {
  return (
    <label className="flex flex-col gap-1 text-xs font-bold text-muted-foreground">
      {label}
      <span className="relative flex items-center">
        <input
          type="number"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, 6))}
          placeholder={placeholder}
          className="h-11 w-full rounded-xl border-2 border-border bg-background pl-3 pr-12 text-sm font-bold text-foreground outline-none focus:border-primary"
        />
        <span className="pointer-events-none absolute right-3 font-mono text-[10px] font-bold text-muted-foreground">{unit}</span>
      </span>
    </label>
  )
}

function num(value: string): number | null {
  if (!value.trim()) return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

export function VitalsCard() {
  const [bandId, setBandId] = useState<AgeBand['id']>('teen')
  const [plain, setPlain] = useState(false)
  const band = ageBands.find((item) => item.id === bandId) ?? ageBands[2]
  const wellness = useWellness()
  const { importToPass } = useAppNav()
  const infant = band.id === 'infant'
  const waterGoal = infant ? 1 : 8

  const [hr, setHr] = useState('')
  const [rr, setRr] = useState('')
  const [temp, setTemp] = useState('')
  const [tempUnit, setTempUnit] = useState<'F' | 'C'>('F')
  const [sleep, setSleep] = useState('')
  const [water, setWater] = useState('')

  const hrVal = num(hr)
  const rrVal = num(rr)
  const sleepVal = num(sleep)
  const waterVal = num(water)
  const tempNum = num(temp)
  const tempF = tempNum !== null ? (tempUnit === 'F' ? tempNum : toFahrenheit(tempNum)) : null

  const hrStatus = evaluate(hrVal, band.heartMin, band.heartMax)
  const rrStatus = evaluate(rrVal, band.breathMin, band.breathMax)
  const sleepStatus = evaluate(sleepVal, band.sleepMin, band.sleepMax)
  const waterStatus = evaluate(waterVal, band.waterMin, band.waterMax)
  const tempStatus: RangeStatus | null =
    tempF === null ? null : tempF >= 100.4 ? 'high' : tempF < 97 ? 'low' : 'in'

  const flags: string[] = []
  if (hrStatus === 'high') flags.push(`Heart rate above the typical ${band.label.toLowerCase()} range (${band.heartRange} bpm).`)
  if (hrStatus === 'low') flags.push(`Heart rate below the typical ${band.label.toLowerCase()} range (${band.heartRange} bpm).`)
  if (rrStatus === 'high') flags.push(`Breathing rate above the typical range (${band.breathRange}/min).`)
  if (rrStatus === 'low') flags.push(`Breathing rate below the typical range (${band.breathRange}/min).`)
  if (sleepStatus === 'low') flags.push(`Sleep is below the ${band.sleepRange} target for this age band.`)
  if (sleepStatus === 'high') flags.push(`Sleep is above the ${band.sleepRange} target for this age band.`)
  if (waterStatus === 'low') flags.push(`${infant ? 'Feeds' : 'Water'} below the typical ${band.waterMin}–${band.waterMax} oz range.`)
  if (tempStatus === 'high') {
    flags.push(
      tempF !== null && tempF >= 100.4
        ? `Temperature ${tempF.toFixed(1)}°F (${toCelsius(tempF)}°C) is a fever.`
        : 'Temperature is high.',
    )
    if (infant && tempF !== null && tempF >= 100.4) flags.push('Fever in an infant under 3 months needs same-day urgent evaluation.')
  }
  if (tempStatus === 'low') flags.push(`Temperature ${tempF?.toFixed(1)}°F is below normal.`)

  const summaryParts: string[] = [`Age band: ${band.label} (${band.range})`]
  if (hrVal !== null) summaryParts.push(`HR ${hrVal} bpm${hrStatus && hrStatus !== 'in' ? ` (${hrStatus})` : ''}`)
  if (rrVal !== null) summaryParts.push(`RR ${rrVal}/min${rrStatus && rrStatus !== 'in' ? ` (${rrStatus})` : ''}`)
  if (tempNum !== null) summaryParts.push(`Temp ${tempNum}°${tempUnit}`)
  if (sleepVal !== null) summaryParts.push(`Sleep ${sleepVal} h${sleepStatus && sleepStatus !== 'in' ? ` (${sleepStatus})` : ''}`)
  if (waterVal !== null) summaryParts.push(`${infant ? 'Feeds' : 'Water'} ${waterVal} oz${waterStatus && waterStatus !== 'in' ? ` (${waterStatus})` : ''}`)

  const attachVitals = () => {
    const redFlags: string[] = []
    if (tempF !== null && tempF >= 100.4) redFlags.push('Fever (100.4°F+)')
    if (rrStatus === 'high' && hrStatus === 'high') redFlags.push('Dizziness / fainting')
    importToPass({
      step: 2,
      temperature: tempNum !== null ? `${tempNum}°${tempUnit}` : undefined,
      vitals: summaryParts.join(' · '),
      redFlags,
      description: `Vitals and habits from the Vitals screen: ${summaryParts.join(', ')}.`,
    })
  }

  const switchTempUnit = (next: 'F' | 'C') => {
    if (next === tempUnit) return
    if (tempNum !== null) {
      setTemp(String(next === 'C' ? toCelsius(tempNum) : toFahrenheit(tempNum)))
    }
    setTempUnit(next)
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
      <Tilt max={3} className="w-full">
        <div className="grid overflow-hidden rounded-[2rem] border border-border bg-card shadow-xl shadow-foreground/5 lg:grid-cols-[1.35fr_0.65fr]">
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
            <p className="-mt-3 text-center text-sm font-semibold text-muted-foreground">
              {band.range} · AAP-style typical ranges for learning
            </p>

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

            {/* My current readings */}
            <div className="flex flex-col gap-4 rounded-3xl border border-border bg-background p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-base font-extrabold tracking-tight">My Current Reading</p>
                  <p className="text-xs text-muted-foreground">Enter actual numbers to compare with the {band.label} range.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPlain((value) => !value)}
                    aria-pressed={plain}
                    className={cn(
                      'flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition-colors',
                      plain
                        ? 'bg-primary text-primary-foreground'
                        : 'border border-border bg-card text-foreground hover:border-primary/40',
                    )}
                  >
                    <BookOpen className="size-3.5" aria-hidden="true" />
                    Plain English
                  </button>
                  <div className="flex items-center gap-1 rounded-full bg-secondary p-1" role="group" aria-label="Temperature unit">
                    {(['F', 'C'] as const).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => switchTempUnit(u)}
                        aria-pressed={tempUnit === u}
                        className={cn(
                          'rounded-full px-3 py-1 font-mono text-xs font-bold transition-colors',
                          tempUnit === u ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground',
                        )}
                      >
                        °{u}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                <NumberField label="Heart rate" unit="bpm" value={hr} onChange={setHr} placeholder="e.g., 76" />
                <NumberField label="Breathing" unit="/min" value={rr} onChange={setRr} placeholder="e.g., 16" />
                <NumberField label="Temperature" unit={`°${tempUnit}`} value={temp} onChange={setTemp} placeholder={tempUnit === 'F' ? '98.6' : '37.0'} />
                <NumberField label="Sleep" unit="hrs" value={sleep} onChange={setSleep} placeholder={String(band.sleep)} />
                <NumberField label={infant ? 'Feeds' : 'Water'} unit="oz" value={water} onChange={setWater} placeholder={String(band.waterOz)} />
              </div>

              {/* Range bars */}
              <div className="flex flex-col gap-4 pt-1">
                <ReadingBar label="Heart rate" unit="bpm" min={band.heartMin} max={band.heartMax} value={hrVal} icon={Activity} />
                <ReadingBar label="Breathing rate" unit="/min" min={band.breathMin} max={band.breathMax} value={rrVal} icon={Wind} />
                <ReadingBar label="Sleep" unit="hrs" min={band.sleepMin} max={band.sleepMax} value={sleepVal} icon={Moon} />
                <ReadingBar
                  label={infant ? 'Feeds' : 'Hydration'}
                  unit="oz"
                  min={band.waterMin}
                  max={band.waterMax}
                  value={waterVal}
                  icon={Droplets}
                />
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-card px-4 py-3 ring-1 ring-border">
                  <p className="flex items-center gap-2 text-sm font-bold">
                    <Thermometer className="size-4 text-primary" aria-hidden="true" />
                    Temperature
                  </p>
                  <p className="font-mono text-xs font-bold text-muted-foreground">
                    Normal {tempUnit === 'F' ? '97.0–100.3°F' : '36.1–37.9°C'} · Fever ≥ {tempUnit === 'F' ? '100.4°F' : '38.0°C'}
                  </p>
                  {tempF !== null ? (
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-0.5 font-mono text-xs font-bold',
                        tempStatus === 'in' && 'bg-primary/12 text-primary',
                        tempStatus === 'high' && 'bg-red-100 text-red-800',
                        tempStatus === 'low' && 'bg-amber-100 text-amber-900',
                      )}
                    >
                      {tempNum}°{tempUnit} · {tempStatus === 'in' ? 'no fever' : tempStatus === 'high' ? 'fever' : 'below normal'}
                    </span>
                  ) : null}
                </div>
              </div>

              {flags.length > 0 ? (
                <div className="flex flex-col gap-1.5 rounded-2xl border border-amber-500/40 bg-amber-50 p-4 text-amber-950">
                  <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest">
                    <AlertTriangle className="size-4 text-amber-700" aria-hidden="true" />
                    Out-of-range readings
                  </p>
                  <ul className="flex flex-col gap-1 text-xs font-semibold leading-relaxed">
                    {flags.map((flag) => (
                      <li key={flag}>• {flag}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Enter a reading to see whether it falls inside or outside the selected age bracket.
                </p>
              )}

              {plain && (
                <div className="flex flex-col gap-2.5 rounded-2xl border border-primary/30 bg-primary/[0.06] p-4">
                  <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-primary">
                    <BookOpen className="size-4" aria-hidden="true" />
                    What these numbers usually mean
                  </p>
                  <ul className="flex flex-col gap-1.5 text-xs leading-relaxed text-foreground/90">
                    <li>
                      <strong>Heart rate ({band.heartRange} bpm typical for {band.label.toLowerCase()}):</strong> how fast the
                      heart beats at rest. Fever, nerves, pain, activity, or dehydration push it up.
                    </li>
                    <li>
                      <strong>Breathing ({band.breathRange}/min typical):</strong> breaths per minute at rest. Fever and
                      exercise raise it; calm rest brings it down.
                    </li>
                    <li>
                      <strong>Temperature:</strong> 97.0–100.3°F (36.1–37.9°C) is the usual resting range. 100.4°F (38°C)
                      or higher counts as a fever. In a baby under 3 months, any fever needs same-day urgent evaluation.
                    </li>
                    <li>
                      <strong>Sleep ({band.sleepRange}):</strong> the amount most kids in this age band need. One short night
                      is common; weeks of poor sleep is worth asking about.
                    </li>
                    <li>
                      <strong>{infant ? 'Feeds' : 'Hydration'} ({band.waterMin}–{band.waterMax} oz typical):</strong> rough
                      daily guidance. Appetite and wet diapers or bathroom trips matter too.
                    </li>
                  </ul>
                  <div className="rounded-xl bg-card p-3 ring-1 ring-border">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      The limits
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-foreground/85">
                      These are typical published ranges for learning — not a diagnosis and not a medical decision. Health,
                      age, fever, stress, and how you measure all change a reading. One number never tells the whole story.
                    </p>
                  </div>
                  <div className="rounded-xl bg-card p-3 ring-1 ring-border">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Questions to ask your pediatrician
                    </p>
                    <ul className="mt-1 flex flex-col gap-1 text-xs font-semibold leading-snug">
                      <li>• Are these readings typical for my child’s age and weight?</li>
                      <li>• Should we recheck anything today, like heart rate or temperature?</li>
                      <li>• What changes at home should make us call or come back sooner?</li>
                    </ul>
                  </div>
                </div>
              )}

              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={attachVitals}
                className="flex h-12 items-center justify-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background shadow-lg shadow-foreground/15"
              >
                <ClipboardPlus className="size-4" aria-hidden="true" />
                Attach Vitals to Checkup Pass
              </motion.button>
            </div>

            {/* Why rates shift */}
            <div className="flex flex-col gap-2 rounded-2xl bg-primary/8 p-4 ring-1 ring-primary/20">
              <p className="text-sm font-extrabold">Why fever or stress shifts heart and breathing rates</p>
              <p className="text-pretty text-xs leading-relaxed text-foreground/90">
                Fever speeds up the body’s metabolism, so the heart beats faster and breathing rises — roughly 8–10 extra beats per
                minute for each 1°C (1.8°F) above normal. Stress, pain, or adrenaline does the same by tightening the nervous
                system. Dehydration lowers blood volume, so the heart compensates by beating faster. That is why one high reading
                during a fever or a nervous visit is read with the whole picture, not alone.
              </p>
            </div>
          </div>

          {/* Daily habits side */}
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
              <Stepper label="Sleep" value={wellness.sleep} onChange={wellness.setSleep} step={0.5} max={16} suffix="h" />
            </div>
            <p className="text-center text-xs font-semibold text-muted-foreground">
              Daily habit log · {infant ? 'Feeds' : 'Hydration'} &amp; sleep vs {band.sleep}h target
            </p>
            <p className="text-pretty text-center text-[11px] leading-relaxed text-muted-foreground">
              Typical published ranges for learning. Your pediatrician reads the whole picture, not one number.
            </p>
          </div>
        </div>
      </Tilt>
    </div>
  )
}
