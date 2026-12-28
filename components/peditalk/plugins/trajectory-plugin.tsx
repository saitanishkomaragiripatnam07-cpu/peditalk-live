'use client'

import { useEffect, useMemo, useState } from 'react'
import { Activity } from 'lucide-react'
import { buildTrajectory, type TrajectoryTrend } from '@/lib/clinical'
import type { PassData } from '@/lib/pass-types'
import { trajectoryMilestones } from '@/components/peditalk/trajectory-sparkline'
import { cn } from '@/lib/utils'
import { Metric, PluginHeader, PluginShell } from './plugin-primitives'

const TREND_OPTIONS: TrajectoryTrend[] = ['Improving', 'Stable', 'Worsening', 'Fluctuating']

const TREND_STYLES: Record<string, string> = {
  Worsening: 'border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]',
  Improving: 'border-[#99F6E4] bg-[#F0FDFA] text-[#115E59]',
  Stable: 'border-[#CBD5E1] bg-[#F8FAFC] text-[#334155]',
  Fluctuating: 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]',
  'Not specified': 'border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]',
}

function clampSeverity(value: number) {
  return Math.min(10, Math.max(1, Math.round(value)))
}

function initialPoints(data: PassData) {
  const trajectory = buildTrajectory(data)
  const s = clampSeverity(trajectory.severity)
  if (trajectory.trend === 'Worsening') return { onset: Math.max(1, s - 3), peak: s, now: s }
  if (trajectory.trend === 'Improving') return { onset: Math.min(10, s + 2), peak: Math.min(10, s + 2), now: Math.max(1, s - 2) }
  if (trajectory.trend === 'Fluctuating') return { onset: Math.max(1, s - 1), peak: Math.min(10, s + 1), now: Math.max(1, s - 1) }
  return { onset: Math.max(1, s - 1), peak: s, now: s }
}

/** Interactive onset/peak/now severity curve with trend selector and event markers. */
export function TrajectoryPlugin({
  data,
  className,
  onTrendChange,
}: {
  data: PassData
  className?: string
  onTrendChange?: (trend: TrajectoryTrend) => void
}) {
  const trajectory = useMemo(() => buildTrajectory(data), [data])
  const initial = useMemo(() => initialPoints(data), [data])
  const [onset, setOnset] = useState(initial.onset)
  const [peak, setPeak] = useState(initial.peak)
  const [nowValue, setNowValue] = useState(initial.now)
  const [trend, setTrend] = useState<TrajectoryTrend>(trajectory.trend)
  const markers = useMemo(() => {
    const base = trajectoryMilestones(data)
    if (data.temperature && !base.some((item) => /temp|fever/i.test(item))) base.unshift(`Temp ${data.temperature}`)
    if (!base.some((item) => /^now/i.test(item))) base.push(`Now: ${nowValue}/10`)
    return base.slice(0, 6)
  }, [data, nowValue])

  useEffect(() => {
    const next = initialPoints(data)
    setOnset(next.onset)
    setPeak(next.peak)
    setNowValue(next.now)
    setTrend(buildTrajectory(data).trend)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.passId])

  const pickTrend = (next: TrajectoryTrend) => {
    setTrend(next)
    onTrendChange?.(next)
  }

  const points = [
    { label: 'Onset', value: onset },
    { label: 'Peak', value: peak },
    { label: 'Now', value: nowValue },
  ]
  const width = 320
  const height = 110
  const padX = 26
  const padTop = 14
  const padBottom = 24
  const plotH = height - padTop - padBottom
  const xAt = (index: number) => padX + (index * (width - padX * 2)) / (points.length - 1)
  const yAt = (value: number) => padTop + ((10 - value) / 9) * plotH
  const path = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${xAt(index).toFixed(1)} ${yAt(point.value).toFixed(1)}`).join(' ')
  const dotColor = (label: string) =>
    label === 'Peak' ? (trend === 'Worsening' ? '#B91C1C' : '#0F766E') : label === 'Now' ? '#0F766E' : '#64748B'

  const sliders: { key: 'onset' | 'peak' | 'now'; label: string; value: number; set: (value: number) => void }[] = [
    { key: 'onset', label: 'Onset', value: onset, set: setOnset },
    { key: 'peak', label: 'Peak', value: peak, set: setPeak },
    { key: 'now', label: 'Current', value: nowValue, set: setNowValue },
  ]

  return (
    <PluginShell label="Interactive symptom trajectory" className={cn('print-avoid-break', className)}>
      <PluginHeader
        icon={<Activity className="size-5" />}
        title="Symptom Trajectory & Sparkline"
        subtitle="Onset → peak → current · event markers"
        right={
          <span
            className={cn(
              'inline-flex items-center rounded-md border px-3 py-1.5 text-xs font-bold transition-colors duration-200 ease-out',
              TREND_STYLES[trend] ?? TREND_STYLES['Not specified'],
            )}
          >
            {trend}
          </span>
        }
      />

      <dl className="grid grid-cols-2 gap-px border-b border-[#E2E8F0] bg-[#E2E8F0] sm:grid-cols-4">
        <div className="bg-white px-5 py-4">
          <Metric label="Onset severity" value={`${onset}/10`} />
        </div>
        <div className="bg-white px-5 py-4">
          <Metric label="Peak severity" value={`${peak}/10`} tone={trend === 'Worsening' ? 'danger' : 'default'} />
        </div>
        <div className="bg-white px-5 py-4">
          <Metric label="Current severity" value={`${nowValue}/10`} tone="teal" />
        </div>
        <div className="bg-white px-5 py-4">
          <Metric label="Impact score" value={`${trajectory.severity}/10`} hint={trajectory.urgencyLevel} />
        </div>
      </dl>

      <div
        className="no-print flex flex-wrap gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4 sm:px-6"
        role="group"
        aria-label="Select severity trend"
      >
        {TREND_OPTIONS.map((option) => {
          const selected = trend === option
          return (
            <button
              key={option}
              type="button"
              onClick={() => pickTrend(option)}
              aria-pressed={selected}
              className={cn(
                'rounded-md border px-3 py-1.5 text-xs font-bold transition-colors duration-150 ease-out',
                selected
                  ? 'border-[#0F766E] bg-[#0F766E] text-white'
                  : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#0F766E] hover:text-[#0F766E]',
              )}
            >
              {option}
            </button>
          )
        })}
      </div>

      <div className="px-5 py-5 sm:px-6">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full"
          role="img"
          aria-label={`Severity over time: onset ${onset} of 10, peak ${peak} of 10, now ${nowValue} of 10. Trend ${trend}.`}
        >
          <line x1={padX} y1={yAt(5)} x2={width - padX} y2={yAt(5)} stroke="#E2E8F0" strokeWidth="1" />
          <line x1={padX} y1={padTop + plotH} x2={width - padX} y2={padTop + plotH} stroke="#E2E8F0" strokeWidth="1" />
          <path d={path} fill="none" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {points.map((point, index) => (
            <g key={point.label}>
              <circle
                cx={xAt(index)}
                cy={yAt(point.value)}
                r="4.5"
                fill="#FFFFFF"
                stroke={dotColor(point.label)}
                strokeWidth="2"
              />
              <text x={xAt(index)} y={yAt(point.value) - 8} textAnchor="middle" fontSize="9" fontWeight="700" fill="#0F172A">
                {point.value}/10
              </text>
              <text
                x={xAt(index)}
                y={height - 6}
                textAnchor={index === 0 ? 'start' : index === points.length - 1 ? 'end' : 'middle'}
                fontSize="9"
                fontWeight="700"
                fill="#475569"
              >
                {point.label}
              </text>
            </g>
          ))}
        </svg>
        <p className="mt-2 text-xs font-semibold text-[#475569]">
          {trajectory.onset} · impact {trajectory.severity}/10 ({trajectory.urgencyLevel})
        </p>
      </div>

      <div className="no-print grid gap-4 border-t border-[#E2E8F0] px-5 py-5 sm:grid-cols-3 sm:px-6">
        {sliders.map((slider) => (
          <label key={slider.key} className="flex flex-col gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-[#475569]">
            <span className="flex items-center justify-between gap-2">
              {slider.label} severity
              <span className="font-mono text-sm tabular-nums text-[#0F172A]">{slider.value}/10</span>
            </span>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={slider.value}
              onChange={(event) => slider.set(Number(event.target.value))}
              aria-label={`${slider.label} severity`}
              className="h-1.5 w-full cursor-pointer accent-[#0F766E]"
            />
          </label>
        ))}
      </div>

      <div className="border-t border-[#E2E8F0] px-5 py-5 sm:px-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#475569]">Event markers</p>
        <ol className="mt-2 flex flex-col divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
          {markers.map((marker, index) => (
            <li key={`${marker}-${index}`} className="flex items-center gap-3 py-3 text-sm font-semibold text-[#0F172A]">
              <span className="font-mono text-xs font-bold tabular-nums text-[#0F766E]">{String(index + 1).padStart(2, '0')}</span>
              {marker}
            </li>
          ))}
        </ol>
      </div>
    </PluginShell>
  )
}
