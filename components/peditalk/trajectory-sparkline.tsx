'use client'

import { useEffect, useMemo, useState } from 'react'
import { buildTrajectory, type TrajectoryTrend } from '@/lib/clinical'
import type { PassData } from '@/lib/pass-types'
import { cn } from '@/lib/utils'

const TREND_OPTIONS: TrajectoryTrend[] = ['Improving', 'Stable', 'Worsening', 'Fluctuating']

const TREND_STYLES: Record<string, string> = {
  Worsening: 'border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]',
  Improving: 'border-[#99F6E4] bg-[#F0FDFA] text-[#115E59]',
  Stable: 'border-[#CBD5E1] bg-[#F8FAFC] text-[#334155]',
  Fluctuating: 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]',
  'Not specified': 'border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]',
}

type Point = { label: string; value: number }

export function sparklinePoints(severity: number, trend: TrajectoryTrend): Point[] {
  const s = Math.min(10, Math.max(1, severity))
  if (trend === 'Worsening') {
    return [
      { label: 'Onset', value: Math.max(1, s - 3) },
      { label: 'Peak', value: Math.min(10, s) },
      { label: 'Now', value: Math.min(10, s) },
    ]
  }
  if (trend === 'Improving') {
    return [
      { label: 'Onset', value: Math.min(10, s + 2) },
      { label: 'Peak', value: Math.min(10, s + 2) },
      { label: 'Now', value: Math.max(1, s - 2) },
    ]
  }
  if (trend === 'Fluctuating') {
    return [
      { label: 'Onset', value: Math.max(1, s - 1) },
      { label: 'Peak', value: Math.min(10, s + 1) },
      { label: 'Now', value: Math.max(1, s - 1) },
    ]
  }
  return [
    { label: 'Onset', value: Math.max(1, s - 1) },
    { label: 'Peak', value: s },
    { label: 'Now', value: s },
  ]
}

export function trajectoryMilestones(data: PassData): string[] {
  const text = `${data.description ?? ''} ${(data.customSymptoms ?? []).join(' ')} ${(data.categories ?? []).join(' ')}`.toLowerCase()
  const list: string[] = []
  if (data.temperature || /fever/.test(text)) list.push('Fever started')
  if (/ear/.test(text)) list.push('Ear pain')
  if (/cough|wheez|breath/.test(text) || data.redFlags?.includes('Trouble breathing')) list.push('Breathing change')
  if (data.medsTried) list.push('OTC / meds given')
  if (data.redFlags?.includes('Missed school or practice')) list.push('Missed school')
  if (data.course) list.push(`Trend: ${data.course}`)
  return list.slice(0, 5)
}

/** Flat SVG severity-over-time sparkline (onset -> peak -> current) plus milestone chips. */
export function SparklineChart({
  data,
  trend,
  compact = false,
  className,
}: {
  data: PassData
  trend: TrajectoryTrend
  compact?: boolean
  className?: string
}) {
  const trajectory = useMemo(() => buildTrajectory(data), [data])
  const points = sparklinePoints(trajectory.severity, trend)
  const width = 280
  const height = compact ? 54 : 70
  const padX = 18
  const padTop = 10
  const padBottom = 16
  const plotH = height - padTop - padBottom
  const xAt = (i: number) => padX + (i * (width - padX * 2)) / (points.length - 1)
  const yAt = (value: number) => padTop + ((10 - value) / 9) * plotH
  const path = points.map((point, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(point.value).toFixed(1)}`).join(' ')
  const dotColor = (label: string) =>
    label === 'Peak' ? (trend === 'Worsening' ? '#B91C1C' : '#0F766E') : label === 'Now' ? '#0F766E' : '#94A3B8'
  const markers = useMemo(() => trajectoryMilestones(data), [data])

  return (
    <div className={cn('flex w-full flex-col gap-1.5', className)}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Severity over time: ${points.map((p) => `${p.label} ${p.value} of 10`).join(', ')}`}
      >
        <line x1={padX} y1={yAt(5)} x2={width - padX} y2={yAt(5)} stroke="#E2E8F0" strokeWidth="1" />
        <line x1={padX} y1={padTop + plotH} x2={width - padX} y2={padTop + plotH} stroke="#E2E8F0" strokeWidth="1" />
        <path d={path} fill="none" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((point, i) => (
          <g key={`${point.label}-${i}`}>
            <circle cx={xAt(i)} cy={yAt(point.value)} r="4" fill="#FFFFFF" stroke={dotColor(point.label)} strokeWidth="2" />
            <text
              x={xAt(i)}
              y={height - 3}
              textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}
              fontSize="9"
              fontWeight="700"
              fill="#475569"
            >
              {point.label} · {point.value}/10
            </text>
          </g>
        ))}
      </svg>
      {markers.length > 0 && !compact && (
        <div className="flex flex-wrap gap-1">
          {markers.map((marker) => (
            <span
              key={marker}
              className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[10px] font-semibold text-[#475569]"
            >
              {marker}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

/** Interactive trajectory: trend badges + sparkline + milestones. */
export function TrajectorySparkline({
  data,
  compact = false,
  className,
  onTrendChange,
}: {
  data: PassData
  compact?: boolean
  className?: string
  onTrendChange?: (trend: TrajectoryTrend) => void
}) {
  const trajectory = useMemo(() => buildTrajectory(data), [data])
  const [trend, setTrend] = useState<TrajectoryTrend>(trajectory.trend)

  useEffect(() => {
    setTrend(trajectory.trend)
  }, [trajectory.trend])

  const pick = (next: TrajectoryTrend) => {
    setTrend(next)
    onTrendChange?.(next)
  }

  return (
    <div className={cn('flex w-full flex-col gap-2', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={cn(
            'inline-flex items-center rounded border px-2 py-0.5 text-xs font-bold transition-colors duration-200 ease-out',
            TREND_STYLES[trend] ?? TREND_STYLES['Not specified'],
          )}
        >
          {trend}
        </span>
        <div className="no-print flex flex-wrap gap-1" role="group" aria-label="Select severity trend">
          {TREND_OPTIONS.map((option) => {
            const active = option === trend
            return (
              <button
                key={option}
                type="button"
                onClick={() => pick(option)}
                aria-pressed={active}
                className={cn(
                  'rounded border px-1.5 py-0.5 text-[10px] font-bold transition-colors duration-150 ease-out',
                  active
                    ? 'border-[#0F766E] bg-[#0F766E] text-white'
                    : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#0F766E] hover:text-[#0F766E]',
                )}
              >
                {option}
              </button>
            )
          })}
        </div>
      </div>
      <SparklineChart data={data} trend={trend} compact={compact} />
    </div>
  )
}
