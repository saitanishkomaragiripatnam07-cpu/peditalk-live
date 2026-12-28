import React from 'react'
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import {
  Activity,
  Apple,
  Bone,
  Brain,
  Check,
  ClipboardList,
  Ear,
  Flame,
  HeartPulse,
  Lightbulb,
  LocateFixed,
  MapPin,
  Mic,
  Moon,
  Navigation,
  Pin,
  Play,
  Stethoscope,
  Timer,
  WalletCards,
  Wind,
} from 'lucide-react'
import { APPLE_SPRING, COLORS, FONTS, TAP_SPRING } from '../theme'
import { AmbientBackdrop, CheckIcon, MaskedLine, PillEyebrow, SpecularSweep } from '../components/MotionKit'
import { BrandLogoMark } from '../components/BrandLogo'
import { BEIGE, BrandEndCard, SfxTrack, SiteFooter, type SfxEvent } from '../components/LaunchKit'

function formatClock(total: number) {
  const safe = Math.max(0, total)
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

const chipStyle: React.CSSProperties = {
  padding: '9px 15px',
  borderRadius: 999,
  backgroundColor: COLORS.ivory,
  border: `1.5px solid ${COLORS.border}`,
  fontFamily: FONTS.mono,
  fontSize: 13.5,
  fontWeight: 800,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color: COLORS.muted,
}

/* ------------------------------------------------------------------ */
/* Chapter 1 — Checkup Pass + Family Profiles + SBAR EN | ES          */
/* ------------------------------------------------------------------ */
const PassChapter: React.FC<{ local: number }> = ({ local }) => {
  const { fps } = useVideoConfig()
  const sel = local >= 24
  const fill = local >= 34
  const es = local >= 56
  const selPop = spring({ frame: local - 24, fps, config: TAP_SPRING })
  const esPop = spring({ frame: local - 56, fps, config: TAP_SPRING })

  const fields = [
    { label: 'Patient name', value: fill ? 'Aarav Patel' : 'e.g., Maya Patel', tone: 'emerald' },
    { label: 'Age', value: fill ? '7' : '—', tone: 'emerald' },
    { label: 'Weight', value: fill ? '55 lbs' : 'Optional', tone: 'emerald' },
    { label: 'Allergies', value: fill ? 'Penicillin' : 'None', tone: 'red' },
  ]
  const labels = es ? ['Situación', 'Antecedentes', 'Evaluación', 'Solicitud'] : ['Situation', 'Background', 'Assessment', 'Request']

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={chipStyle}>Family profiles</span>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 15px',
            borderRadius: 999,
            backgroundColor: sel ? COLORS.emerald : COLORS.ivory,
            color: sel ? COLORS.ivory : COLORS.muted,
            border: `1.5px solid ${sel ? COLORS.emerald : COLORS.border}`,
            fontFamily: FONTS.sans,
            fontSize: 17,
            fontWeight: 800,
            transform: `scale(${sel ? interpolate(selPop, [0, 1], [0.85, 1]) : 1})`,
          }}
        >
          {sel ? <CheckIcon size={15} color={COLORS.ivory} strokeWidth={3.2} /> : null}
          {sel ? 'Autofilled in 1 tap' : 'Tap a profile'}
        </span>
      </div>

      <div style={{ display: 'flex', gap: 12 }}>
        {[
          { name: 'Maya', meta: '· 16', active: false },
          { name: 'Aarav', meta: '· 7 · Child', active: sel },
        ].map((p) => (
          <span
            key={p.name}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '11px 20px',
              borderRadius: 999,
              border: `2px solid ${p.active ? COLORS.emerald : COLORS.border}`,
              backgroundColor: p.active ? COLORS.emerald : COLORS.ivory,
              color: p.active ? COLORS.ivory : COLORS.ink,
              fontFamily: FONTS.sans,
              fontSize: 20,
              fontWeight: 800,
            }}
          >
            {p.name}
            <span style={{ opacity: 0.72, fontWeight: 600 }}>{p.meta}</span>
          </span>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {fields.map((field, i) => {
          const isRed = field.tone === 'red'
          return (
            <div
              key={field.label}
              style={{
                padding: '13px 18px',
                borderRadius: 22,
                border: `2px solid ${fill ? (isRed ? COLORS.red : COLORS.emerald) : COLORS.border}`,
                backgroundColor: fill ? (isRed ? COLORS.redSoft : COLORS.emeraldSoft) : COLORS.ivory,
                display: 'flex',
                flexDirection: 'column',
                gap: 3,
                opacity: interpolate(local, [32 + i * 2, 40 + i * 2], [0.35, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
              }}
            >
              <span style={{ fontFamily: FONTS.mono, fontSize: 12.5, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: isRed && fill ? COLORS.red : fill ? COLORS.emeraldDeep : COLORS.muted }}>
                {field.label}
              </span>
              <span style={{ fontFamily: FONTS.sans, fontSize: 23, fontWeight: 800, color: COLORS.ink }}>{field.value}</span>
            </div>
          )
        })}
      </div>

      <div
        style={{
          padding: 18,
          borderRadius: 26,
          backgroundColor: COLORS.ivory,
          border: `1.5px solid ${COLORS.border}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 9,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: FONTS.sans, fontSize: 23, fontWeight: 800, letterSpacing: '-0.02em', color: COLORS.ink }}>
            {es ? 'Guion SBAR de 30 segundos' : '30-second SBAR script'}
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              borderRadius: 999,
              padding: 3,
              backgroundColor: COLORS.secondary,
              fontFamily: FONTS.sans,
              fontSize: 16.5,
              fontWeight: 800,
              transform: `scale(${es ? interpolate(esPop, [0, 1], [1.12, 1]) : 1})`,
            }}
          >
            <span style={{ padding: '6px 12px', borderRadius: 999, backgroundColor: !es ? COLORS.emerald : 'transparent', color: !es ? COLORS.ivory : COLORS.muted }}>EN</span>
            <span style={{ color: COLORS.muted, opacity: 0.5, fontSize: 13 }}>|</span>
            <span style={{ padding: '6px 12px', borderRadius: 999, backgroundColor: es ? COLORS.emerald : 'transparent', color: es ? COLORS.ivory : COLORS.muted }}>ES</span>
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {labels.map((label, i) => (
            <div
              key={label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                padding: '9px 12px',
                borderRadius: 15,
                backgroundColor: COLORS.white,
                border: `1.5px solid ${COLORS.border}`,
              }}
            >
              <span
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 11,
                  backgroundColor: COLORS.emerald,
                  color: COLORS.ivory,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONTS.mono,
                  fontSize: 16,
                  fontWeight: 800,
                }}
              >
                {['S', 'B', 'A', 'R'][i]}
              </span>
              <span style={{ fontFamily: FONTS.sans, fontSize: 18.5, fontWeight: 700, color: COLORS.ink }}>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Chapter 2 — Body Guide + Red Flags                                 */
/* ------------------------------------------------------------------ */
const BODY_ITEMS = [
  { label: 'Head & Ears', Icon: Ear },
  { label: 'Throat', Icon: Mic },
  { label: 'Lungs', Icon: Wind },
  { label: 'Heart', Icon: HeartPulse },
  { label: 'Stomach', Icon: Apple },
  { label: 'Sleep', Icon: Moon },
  { label: 'Joints', Icon: Bone },
  { label: 'Stress', Icon: Brain },
]

const BodyChapter: React.FC<{ local: number }> = ({ local }) => {
  const { fps } = useVideoConfig()
  const sel = local >= 24
  const flagsIn = spring({ frame: local - 32, fps, config: APPLE_SPRING })
  const addIn = spring({ frame: local - 46, fps, config: TAP_SPRING })
  const flags = [
    'Struggling to breathe, speaking in short words, or grunting',
    'Lips, tongue, or face turning blue or gray',
    'A rescue inhaler is not helping, or you need it more often',
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={chipStyle}>Body Guide · 8 systems</span>
        <span style={{ fontFamily: FONTS.sans, fontSize: 17, fontWeight: 700, color: COLORS.muted }}>Tap where it hurts</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {BODY_ITEMS.map((item) => {
          const active = sel && item.label === 'Lungs'
          const Icon = item.Icon
          return (
            <div
              key={item.label}
              style={{
                height: 140,
                borderRadius: 24,
                border: `2px solid ${active ? COLORS.emerald : COLORS.border}`,
                backgroundColor: active ? COLORS.emerald : COLORS.ivory,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 9,
                boxShadow: active ? '0 16px 30px rgba(5,150,105,0.26)' : 'none',
              }}
            >
              <Icon size={34} color={active ? COLORS.ivory : COLORS.coral} strokeWidth={2.4} />
              <span style={{ fontFamily: FONTS.sans, fontSize: 17, fontWeight: 800, color: active ? COLORS.ivory : COLORS.ink }}>{item.label}</span>
            </div>
          )
        })}
      </div>

      <div
        style={{
          padding: '18px 20px',
          borderRadius: 26,
          backgroundColor: COLORS.redSoft,
          border: `2px solid rgba(220,38,38,0.35)`,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          transform: `translateY(${interpolate(flagsIn, [0, 1], [40, 0])}px) scale(${interpolate(flagsIn, [0, 1], [0.95, 1])})`,
          opacity: interpolate(flagsIn, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: FONTS.mono, fontSize: 14.5, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: COLORS.red }}>
            ▲ Lungs &amp; Breathing · red flags
          </span>
          <span
            style={{
              padding: '8px 16px',
              borderRadius: 999,
              backgroundColor: COLORS.ink,
              color: COLORS.ivory,
              fontFamily: FONTS.sans,
              fontSize: 16,
              fontWeight: 800,
              transform: `scale(${interpolate(addIn, [0, 1], [0.7, 1])})`,
              opacity: interpolate(addIn, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
            }}
          >
            + Add to Pass
          </span>
        </div>
        {flags.map((flag, i) => (
          <div key={flag} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', opacity: interpolate(local, [32 + i * 4, 40 + i * 4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
            <span style={{ width: 9, height: 9, borderRadius: 999, backgroundColor: COLORS.red, marginTop: 9, flexShrink: 0 }} />
            <span style={{ fontFamily: FONTS.sans, fontSize: 20, fontWeight: 600, lineHeight: 1.28, color: '#450A0A' }}>{flag}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Chapter 3 — Vitals Analyzer                                        */
/* ------------------------------------------------------------------ */
const MiniBar: React.FC<{
  label: string
  value: string
  badge: string
  color: string
  badgeBg: string
  zoneLeft: number
  zoneWidth: number
  markerPct: number
  progress: number
  fever?: boolean
}> = ({ label, value, badge, color, badgeBg, zoneLeft, zoneWidth, markerPct, progress, fever = false }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <span style={{ fontFamily: FONTS.sans, fontSize: 21, fontWeight: 800, color: COLORS.ink }}>{label}</span>
      <span style={{ padding: '5px 12px', borderRadius: 999, backgroundColor: badgeBg, color, fontFamily: FONTS.sans, fontSize: 16, fontWeight: 800, opacity: progress > 0.4 ? 1 : 0.25 }}>
        {badge}
      </span>
    </div>
    <div style={{ position: 'relative', height: 30, borderRadius: 999, backgroundColor: COLORS.secondary }}>
      <div style={{ position: 'absolute', top: 5, bottom: 5, left: `${zoneLeft}%`, width: `${zoneWidth * progress}%`, borderRadius: 999, backgroundColor: 'rgba(5,150,105,0.18)', border: '1.5px solid rgba(5,150,105,0.35)' }} />
      {fever ? <div style={{ position: 'absolute', top: 5, bottom: 5, left: '81.5%', right: 0, borderRadius: 999, backgroundColor: 'rgba(220,38,38,0.16)', border: '1.5px solid rgba(220,38,38,0.4)', opacity: progress }} /> : null}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: `${interpolate(progress, [0, 1], [8, markerPct])}%`,
          width: 30,
          height: 30,
          borderRadius: 999,
          backgroundColor: color,
          border: `4px solid ${COLORS.white}`,
          boxShadow: '0 5px 14px rgba(17,24,39,0.22)',
          transform: 'translate(-50%, -50%)',
          opacity: progress > 0.05 ? 1 : 0,
        }}
      />
    </div>
  </div>
)

const VitalsChapter: React.FC<{ local: number }> = ({ local }) => {
  const { fps } = useVideoConfig()
  const barP = spring({ frame: local - 24, fps, config: APPLE_SPRING })
  const alertP = spring({ frame: local - 40, fps, config: APPLE_SPRING })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ height: 58, borderRadius: 999, backgroundColor: COLORS.secondary, padding: 5, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' }}>
        {['Infant', 'Child', 'Adolescent'].map((band) => {
          const active = band === 'Adolescent'
          return (
            <div key={band} style={{ borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: active ? COLORS.white : 'transparent', boxShadow: active ? '0 4px 10px rgba(17,24,39,0.1)' : 'none', fontFamily: FONTS.sans, fontSize: 19, fontWeight: 800, color: active ? COLORS.ink : COLORS.muted }}>
              {band}
            </div>
          )
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {[
          { value: '72', unit: 'bpm', label: 'Resting heart' },
          { value: '16', unit: '/min', label: 'Breathing' },
          { value: '9', unit: 'hrs', label: 'Sleep target' },
        ].map((stat) => (
          <div key={stat.label} style={{ padding: '14px 8px', borderRadius: 24, backgroundColor: COLORS.ivory, border: `1.5px solid ${COLORS.border}`, textAlign: 'center' }}>
            <span style={{ fontFamily: FONTS.sans, fontSize: 42, fontWeight: 800, letterSpacing: '-0.04em', color: COLORS.emerald }}>
              {stat.value}
              <span style={{ fontSize: 17, fontWeight: 700, marginLeft: 3, color: COLORS.muted }}>{stat.unit}</span>
            </span>
            <div style={{ fontFamily: FONTS.sans, fontSize: 16.5, fontWeight: 800, color: COLORS.ink }}>{stat.label}</div>
          </div>
        ))}
      </div>

      <div style={{ padding: 20, borderRadius: 28, backgroundColor: COLORS.ivory, border: `1.5px solid ${COLORS.border}`, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: FONTS.sans, fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em', color: COLORS.ink }}>My Current Reading</span>
          <span style={{ display: 'flex', gap: 10 }}>
            <span style={{ padding: '7px 14px', borderRadius: 16, border: `2px solid ${COLORS.emerald}`, backgroundColor: COLORS.white, fontFamily: FONTS.sans, fontSize: 21, fontWeight: 800, color: COLORS.ink }}>
              76 <span style={{ fontFamily: FONTS.mono, fontSize: 13, color: COLORS.muted }}>bpm</span>
            </span>
            <span style={{ padding: '7px 14px', borderRadius: 16, border: `2px solid ${COLORS.red}`, backgroundColor: COLORS.white, fontFamily: FONTS.sans, fontSize: 21, fontWeight: 800, color: COLORS.ink }}>
              100.8<span style={{ fontFamily: FONTS.mono, fontSize: 13, color: COLORS.muted }}>°F</span>
            </span>
          </span>
        </div>
        <MiniBar label="Heart rate · typical 60–100 bpm" value="76 bpm" badge="Yours 76 bpm · in range" color={COLORS.emerald} badgeBg="rgba(5,150,105,0.12)" zoneLeft={23.7} zoneWidth={52.6} markerPct={44.7} progress={barP} />
        <MiniBar label="Temperature · normal 97.0–100.3°F" value="100.8°F" badge="Yours 100.8°F · fever" color={COLORS.red} badgeBg="rgba(220,38,38,0.12)" zoneLeft={18.5} zoneWidth={61.1} markerPct={88.9} progress={barP} fever />
      </div>

      <div
        style={{
          padding: '13px 18px',
          borderRadius: 22,
          backgroundColor: COLORS.redSoft,
          border: `1.5px solid rgba(220,38,38,0.32)`,
          fontFamily: FONTS.sans,
          fontSize: 19,
          fontWeight: 700,
          color: '#450A0A',
          transform: `translateY(${interpolate(alertP, [0, 1], [16, 0])}px)`,
          opacity: interpolate(alertP, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        Out-of-range: 100.8°F (38.2°C) is a fever. Recheck and mention it at check-in.
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Chapter 4 — Case Quiz                                              */
/* ------------------------------------------------------------------ */
const QuizChapter: React.FC<{ local: number }> = ({ local }) => {
  const { fps } = useVideoConfig()
  const answered = local >= 26
  const pearlIn = spring({ frame: local - 36, fps, config: APPLE_SPRING })
  const xp = local < 28 ? 120 : Math.min(170, Math.round(120 + (local - 28) * 2.2))
  const options = [
    { label: 'Can I tape it and play tomorrow?', correct: false },
    { label: 'Could this involve a growth plate?', correct: true },
    { label: 'Do I need an MRI tonight?', correct: false },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={chipStyle}>Sports Medicine · 1/8</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontFamily: FONTS.sans, fontSize: 22, fontWeight: 800, color: COLORS.coral }}>
            <Flame size={23} color={COLORS.coral} strokeWidth={2.6} />
            {answered ? 5 : 4}
          </span>
          <span style={{ fontFamily: FONTS.mono, fontSize: 21, fontWeight: 800, color: COLORS.emeraldDeep }}>{xp} XP</span>
        </span>
      </div>

      <div style={{ padding: '14px 18px', borderRadius: 22, backgroundColor: 'rgba(239,235,228,0.6)', border: `1.5px solid ${COLORS.border}` }}>
        <div style={{ fontFamily: FONTS.mono, fontSize: 12.5, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: COLORS.muted }}>Patient context &amp; vitals</div>
        <div style={{ marginTop: 4, fontFamily: FONTS.sans, fontSize: 18.5, fontWeight: 600, lineHeight: 1.3, color: COLORS.ink }}>
          16-year-old soccer player · HR 92, RR 18, Temp 98.4°F · Left ankle swollen, can walk with a limp.
        </div>
      </div>

      <div style={{ fontFamily: FONTS.sans, fontSize: 27, fontWeight: 800, letterSpacing: '-0.025em', lineHeight: 1.15, color: COLORS.ink }}>
        A 16-year-old twists an ankle in soccer. What do you ask first?
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {options.map((opt) => {
          const active = answered && opt.correct
          return (
            <div
              key={opt.label}
              style={{
                height: 60,
                borderRadius: 20,
                border: `2.5px solid ${active ? COLORS.emerald : COLORS.border}`,
                backgroundColor: active ? COLORS.emerald : COLORS.ivory,
                color: active ? COLORS.ivory : COLORS.ink,
                padding: '0 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontFamily: FONTS.sans,
                fontSize: 20.5,
                fontWeight: 700,
                opacity: answered && !opt.correct ? 0.45 : 1,
                boxShadow: active ? '0 14px 28px rgba(5,150,105,0.26)' : 'none',
              }}
            >
              {opt.label}
              {active ? <Check size={24} color={COLORS.ivory} strokeWidth={3.2} /> : null}
            </div>
          )
        })}
      </div>

      <div
        style={{
          padding: '16px 20px',
          borderRadius: 24,
          backgroundColor: COLORS.emeraldSoft,
          border: `1.5px solid rgba(5,150,105,0.3)`,
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          transform: `translateY(${interpolate(pearlIn, [0, 1], [26, 0])}px)`,
          opacity: interpolate(pearlIn, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontFamily: FONTS.mono, fontSize: 13.5, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: COLORS.emeraldDeep }}>
          <Lightbulb size={20} color={COLORS.emerald} strokeWidth={2.6} />
          Clinical Pearl · +50 XP
        </span>
        <span style={{ fontFamily: FONTS.sans, fontSize: 19, fontWeight: 700, lineHeight: 1.32, color: COLORS.ink }}>
          Growing bones often give at the growth plate before a ligament does. A foot that looks bent or cannot bear weight needs a same-day look.
        </span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Chapter 5 — Playbook + Urgent Care                                 */
/* ------------------------------------------------------------------ */
const PlaybookChapter: React.FC<{ local: number }> = ({ local }) => {
  const { fps } = useVideoConfig()
  const elapsed = frameSafe(local)
  const pinnedIn = spring({ frame: local - 30, fps, config: APPLE_SPRING })
  const careIn = spring({ frame: local - 40, fps, config: APPLE_SPRING })
  const pct = (elapsed / 900) * 100

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ padding: 20, borderRadius: 26, backgroundColor: COLORS.ivory, border: `1.5px solid ${COLORS.border}` }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontFamily: FONTS.mono, fontSize: 13.5, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: COLORS.coral }}>
              <Timer size={18} color={COLORS.coral} strokeWidth={2.8} />
              Live 15-minute visit pacer
            </span>
            <div style={{ fontFamily: FONTS.mono, fontSize: 52, fontWeight: 800, letterSpacing: '-0.03em', color: COLORS.ink, lineHeight: 1.05 }}>{formatClock(elapsed)}</div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 17, fontWeight: 600, color: COLORS.muted }}>
              {formatClock(900 - elapsed)} left · Now:{' '}
              <span style={{ color: COLORS.ink, fontWeight: 800 }}>{elapsed < 300 ? 'The first five minutes' : 'Say it in 30 seconds'}</span>
            </div>
          </div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '12px 20px', borderRadius: 999, backgroundColor: COLORS.secondary, color: COLORS.ink, fontFamily: FONTS.sans, fontSize: 18.5, fontWeight: 800 }}>
            <Play size={18} color={COLORS.ink} strokeWidth={2.8} />
            Running
          </span>
        </div>
        <div style={{ marginTop: 14, height: 12, borderRadius: 999, backgroundColor: COLORS.secondary, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct}%`, borderRadius: 999, background: `linear-gradient(90deg, ${COLORS.emerald}, ${COLORS.coral})` }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 7, fontFamily: FONTS.mono, fontSize: 12.5, fontWeight: 800, color: COLORS.muted }}>
          {['0:00', '5:00', '7:00', '12:00', '15:00'].map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </div>

      <div
        style={{
          padding: '16px 20px',
          borderRadius: 24,
          backgroundColor: COLORS.ivory,
          border: `1.5px solid ${COLORS.border}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          transform: `translateY(${interpolate(pinnedIn, [0, 1], [26, 0])}px)`,
          opacity: interpolate(pinnedIn, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontFamily: FONTS.mono, fontSize: 13.5, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: COLORS.coral }}>
          <Pin size={18} color={COLORS.coral} strokeWidth={2.8} />
          Pinned questions
        </span>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '11px 14px', borderRadius: 18, backgroundColor: COLORS.emeraldSoft, border: `1.5px solid rgba(5,150,105,0.28)` }}>
          <span style={{ fontFamily: FONTS.sans, fontSize: 19, fontWeight: 800, color: COLORS.ink }}>“When should we worry or come back?”</span>
          <span style={{ padding: '5px 12px', borderRadius: 999, backgroundColor: COLORS.emerald, color: COLORS.ivory, fontFamily: FONTS.mono, fontSize: 12, fontWeight: 800, letterSpacing: '0.08em' }}>PINNED</span>
        </div>
      </div>

      <div
        style={{
          padding: '16px 20px',
          borderRadius: 24,
          backgroundColor: COLORS.ivory,
          border: `1.5px solid ${COLORS.border}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 11,
          transform: `translateY(${interpolate(careIn, [0, 1], [26, 0])}px)`,
          opacity: interpolate(careIn, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: FONTS.sans, fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', color: COLORS.ink }}>Need care now?</span>
          <span style={{ fontFamily: FONTS.sans, fontSize: 16, fontWeight: 700, color: COLORS.emeraldDeep }}>ZIP or location</span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ flex: 1, height: 48, borderRadius: 999, backgroundColor: COLORS.white, border: `2px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', gap: 8, padding: '0 15px', fontFamily: FONTS.sans, fontSize: 17, fontWeight: 600, color: 'rgba(91,97,112,0.65)' }}>
            <MapPin size={18} color={COLORS.emerald} strokeWidth={2.6} />
            ZIP code
          </div>
          <div style={{ height: 48, padding: '0 15px', borderRadius: 999, backgroundColor: COLORS.emeraldSoft, border: `2px solid ${COLORS.emerald}`, display: 'flex', alignItems: 'center', gap: 7, fontFamily: FONTS.sans, fontSize: 17, fontWeight: 800, color: COLORS.emeraldDeep, whiteSpace: 'nowrap' }}>
            <LocateFixed size={18} color={COLORS.emeraldDeep} strokeWidth={2.6} />
            Location set
          </div>
        </div>
        <div style={{ height: 54, borderRadius: 999, backgroundColor: COLORS.emerald, color: COLORS.ivory, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9, fontFamily: FONTS.sans, fontSize: 20, fontWeight: 800, boxShadow: '0 14px 28px rgba(5,150,105,0.28)' }}>
          <Navigation size={20} color={COLORS.ivory} strokeWidth={2.6} />
          Find Nearest Pediatric Urgent Care
        </div>
      </div>
    </div>
  )
}

function frameSafe(local: number) {
  return Math.min(342, Math.max(0, Math.round((local - 14) * 7)))
}

/* ------------------------------------------------------------------ */
/* Chapter 6 — Whole toolkit                                          */
/* ------------------------------------------------------------------ */
const TOOLS = [
  { title: 'Checkup Pass', sub: '30-second doctor pass', Icon: ClipboardList },
  { title: 'Body Guide', sub: 'Tap where it hurts', Icon: Stethoscope },
  { title: 'Vitals', sub: 'Know what’s normal', Icon: HeartPulse },
  { title: 'Case Quiz', sub: 'Clinical pearls + XP', Icon: Lightbulb },
  { title: 'Playbook', sub: 'Own the 15-min visit', Icon: Timer },
  { title: 'Saved Passes', sub: 'Wallet, QR & compare', Icon: WalletCards },
]

const ToolkitChapter: React.FC<{ local: number }> = ({ local }) => {
  const { fps } = useVideoConfig()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={chipStyle}>All tools · one place</span>
        <span style={{ fontFamily: FONTS.sans, fontSize: 17, fontWeight: 700, color: COLORS.muted }}>Smoother surfaces everywhere</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {TOOLS.map((tool, i) => {
          const p = spring({ frame: local - (4 + i * 4), fps, config: APPLE_SPRING })
          const Icon = tool.Icon
          return (
            <div
              key={tool.title}
              style={{
                height: 136,
                borderRadius: 26,
                backgroundColor: COLORS.ivory,
                border: `1.5px solid ${COLORS.border}`,
                padding: '0 20px',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                transform: `translateY(${interpolate(p, [0, 1], [26, 0])}px) scale(${interpolate(p, [0, 1], [0.94, 1])})`,
                opacity: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
              }}
            >
              <div style={{ width: 56, height: 56, flexShrink: 0, borderRadius: 18, backgroundColor: 'rgba(5,150,105,0.11)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={28} color={COLORS.emerald} strokeWidth={2.4} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <span style={{ fontFamily: FONTS.sans, fontSize: 23, fontWeight: 800, letterSpacing: '-0.025em', color: COLORS.ink }}>{tool.title}</span>
                <span style={{ fontFamily: FONTS.sans, fontSize: 15.5, fontWeight: 600, color: COLORS.muted }}>{tool.sub}</span>
              </div>
            </div>
          )
        })}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: '16px 20px',
          borderRadius: 24,
          backgroundColor: COLORS.ink,
          color: COLORS.ivory,
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <span style={{ padding: '8px 14px', borderRadius: 999, backgroundColor: COLORS.emerald, color: COLORS.ivory, fontFamily: FONTS.sans, fontSize: 17, fontWeight: 800 }}>EN | ES</span>
          <span style={{ fontFamily: FONTS.sans, fontSize: 21, fontWeight: 800 }}>Instant exam-room Spanish</span>
        </span>
        <Activity size={26} color={COLORS.emeraldLight} strokeWidth={2.4} />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Reel chapters config                                               */
/* ------------------------------------------------------------------ */
type Chapter = {
  at: number
  eyebrow: string
  lines: React.ReactNode[]
  caption: string
  Content: React.FC<{ local: number }>
}

const CHAPTERS: Chapter[] = [
  {
    at: 350,
    eyebrow: 'Checkup Pass',
    lines: ['30-Second Pass,', <span key="l">now in <span style={{ color: COLORS.emerald }}>one tap</span></span>],
    caption: 'Family Profiles autofill · SBAR script in EN | ES',
    Content: PassChapter,
  },
  {
    at: 450,
    eyebrow: 'Body Guide',
    lines: ['Tap Where', <span key="l"><span style={{ color: COLORS.emerald }}>It Hurts</span></span>],
    caption: 'Body-system drill-down · red flags · Add to Pass',
    Content: BodyChapter,
  },
  {
    at: 550,
    eyebrow: 'Vitals Analyzer',
    lines: ['Know What’s', <span key="l"><span style={{ color: COLORS.emerald }}>Normal</span> — live</span>],
    caption: 'Live heart rate & temp inputs · animated AAP range bars',
    Content: VitalsChapter,
  },
  {
    at: 650,
    eyebrow: 'Case Quiz',
    lines: ['Test Your', <span key="l">Clinical <span style={{ color: COLORS.emerald }}>Eye</span></span>],
    caption: 'Real teen & pediatric cases · Clinical Pearls · XP streak',
    Content: QuizChapter,
  },
  {
    at: 750,
    eyebrow: 'Visit Playbook',
    lines: ['Own Your', <span key="l">15-Minute <span style={{ color: COLORS.emerald }}>Visit</span></span>],
    caption: 'Live visit pacer · pinned questions · urgent care finder',
    Content: PlaybookChapter,
  },
  {
    at: 850,
    eyebrow: 'The Full Toolkit',
    lines: ['Every Tool.', <span key="l">One <span style={{ color: COLORS.emerald }}>Tap</span> Away.</span>],
    caption: 'Smoother surfaces · saved passes · EN | ES translator',
    Content: ToolkitChapter,
  },
]

const CHAPTER_STARTS = CHAPTERS.map((c) => c.at)

/* ------------------------------------------------------------------ */
/* Reel                                                               */
/* ------------------------------------------------------------------ */
export const NewUpdateLaunchReel: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  // Intro kinetic lines
  const pNew = spring({ frame: frame - 4, fps, config: { mass: 0.8, stiffness: 210, damping: 20 } })
  const pUpdate = spring({ frame: frame - 20, fps, config: { mass: 0.8, stiffness: 210, damping: 20 } })
  const pHere = spring({ frame: frame - 36, fps, config: { mass: 0.8, stiffness: 210, damping: 20 } })
  const pBadge = spring({ frame: frame - 58, fps, config: TAP_SPRING })
  const pSub = spring({ frame: frame - 86, fps, config: APPLE_SPRING })

  // Beige logo transition
  const beigeIn = spring({ frame: frame - 158, fps, config: { mass: 0.9, stiffness: 170, damping: 25 } })
  const beigeY = interpolate(beigeIn, [0, 1], [100, 0])
  const beigeRadius = beigeY > 0.4 ? 70 : 0
  const wordIn = spring({ frame: frame - 212, fps, config: APPLE_SPRING })
  const ringP = interpolate(frame, [168, 260], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })

  // Showcase transition
  const showIn = spring({ frame: frame - 340, fps, config: { mass: 0.9, stiffness: 165, damping: 26 } })
  const showY = interpolate(showIn, [0, 1], [100, 0])
  const showRadius = showY > 0.4 ? 64 : 0

  const activeIndex = Math.max(
    0,
    CHAPTER_STARTS.reduce((acc, start, i) => (frame >= start ? i : acc), 0),
  )
  const chapter = CHAPTERS[activeIndex]
  const local = frame - chapter.at
  const headerP = spring({ frame: local, fps, config: APPLE_SPRING })
  const cardP = spring({ frame: local - 4, fps, config: APPLE_SPRING })
  const capP = spring({ frame: local - 10, fps, config: APPLE_SPRING })

  const events: SfxEvent[] = [
    { at: 2, sound: 'whoosh', volume: 0.55 },
    { at: 20, sound: 'pop' },
    { at: 38, sound: 'pop' },
    { at: 60, sound: 'pop' },
    { at: 158, sound: 'whoosh', volume: 0.7 },
    { at: 186, sound: 'pop' },
    { at: 214, sound: 'pop' },
    { at: 336, sound: 'whoosh', volume: 0.65 },
    ...CHAPTERS.map((c, i) => ({ at: c.at + 24, sound: 'click' as const, volume: 0.85 })),
    ...CHAPTERS.map((c, i) => ({ at: c.at + 38, sound: 'pop' as const, volume: i === 0 ? 0.85 : 0.6 })),
    { at: 965, sound: 'whoosh' },
    { at: 987, sound: 'pop' },
  ]

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.ink, overflow: 'hidden' }}>
      <SfxTrack events={events} />

      {/* ---------------- INTRO: NEW UPDATE IS HERE ---------------- */}
      <AmbientBackdrop dark />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'repeating-linear-gradient(135deg, rgba(52,211,153,0.05) 0px, rgba(52,211,153,0.05) 2px, transparent 2px, transparent 34px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          paddingTop: 280,
          paddingBottom: 220,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          textAlign: 'center',
        }}
      >
        <div style={{ marginBottom: 14 }}>
          <PillEyebrow text="The update is live" delay={0} dark accent={COLORS.emeraldLight} />
        </div>
        {[
          { text: 'NEW', p: pNew, size: 236, color: COLORS.ivory },
          { text: 'UPDATE', p: pUpdate, size: 204, color: COLORS.emeraldLight },
          { text: 'IS HERE', p: pHere, size: 164, color: COLORS.ivory },
        ].map((line) => (
          <div key={line.text} style={{ overflow: 'hidden', paddingBottom: 6 }}>
            <div
              style={{
                fontFamily: FONTS.sans,
                fontSize: line.size,
                fontWeight: 800,
                letterSpacing: '-0.055em',
                lineHeight: 0.88,
                color: line.color,
                transform: `translateY(${interpolate(line.p, [0, 1], [115, 0])}%) scale(${interpolate(line.p, [0, 1], [0.9, 1])})`,
                opacity: interpolate(line.p, [0, 0.25], [0, 1], { extrapolateRight: 'clamp' }),
              }}
            >
              {line.text}
            </div>
          </div>
        ))}

        <div
          style={{
            position: 'relative',
            marginTop: 34,
            padding: '22px 48px',
            borderRadius: 999,
            backgroundColor: COLORS.emerald,
            color: COLORS.ivory,
            boxShadow: '0 26px 60px rgba(5,150,105,0.42)',
            transform: `translateY(${interpolate(pBadge, [0, 1], [50, 0])}px) scale(${interpolate(pBadge, [0, 1], [0.7, 1])})`,
            opacity: interpolate(pBadge, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <span style={{ fontFamily: FONTS.mono, fontSize: 46, fontWeight: 800, letterSpacing: '0.06em' }}>PEDITALK 2.0</span>
          <SpecularSweep startFrame={78} duration={64} borderRadius={999} intensity={0.45} />
        </div>

        <div
          style={{
            marginTop: 24,
            fontFamily: FONTS.sans,
            fontSize: 31,
            fontWeight: 600,
            color: 'rgba(250,248,245,0.76)',
            transform: `translateY(${interpolate(pSub, [0, 1], [24, 0])}px)`,
            opacity: interpolate(pSub, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          Smoother surfaces · smarter tools · same heart
        </div>
      </div>

      {/* ---------------- BEIGE ANIMATED LOGO TRANSITION ---------------- */}
      {frame >= 158 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 30,
            backgroundColor: BEIGE,
            transform: `translateY(${beigeY}%)`,
            borderTopLeftRadius: beigeRadius,
            borderTopRightRadius: beigeRadius,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: 'radial-gradient(rgba(17,24,39,0.075) 1.7px, transparent 1.7px)',
              backgroundSize: '40px 40px',
            }}
          />
          <div style={{ position: 'absolute', top: -240, right: -200, width: 780, height: 780, borderRadius: 999, background: 'radial-gradient(circle, rgba(5,150,105,0.20) 0%, rgba(5,150,105,0) 68%)' }} />
          <div style={{ position: 'absolute', bottom: -260, left: -200, width: 840, height: 840, borderRadius: 999, background: 'radial-gradient(circle, rgba(250,248,245,0.85) 0%, rgba(250,248,245,0) 70%)' }} />

          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 30,
              paddingBottom: 40,
            }}
          >
            <div style={{ position: 'relative', width: 400, height: 380, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ position: 'absolute', width: 280, height: 280, borderRadius: 86, border: `3px solid ${COLORS.emerald}`, transform: `scale(${1 + ringP * 0.65})`, opacity: (1 - ringP) * 0.55 }} />
              <div style={{ position: 'absolute', width: 280, height: 280, borderRadius: 86, border: `2px solid ${COLORS.ink}`, transform: `scale(${1 + ringP * 1.15})`, opacity: (1 - ringP) * 0.2 }} />
              <div style={{ position: 'absolute', width: 280, height: 280, borderRadius: 86, border: `2px solid ${COLORS.emerald}`, transform: `scale(${0.7 + ringP * 0.35})`, opacity: ringP * 0.4 }} />
              <div style={{ position: 'relative', borderRadius: 72, overflow: 'hidden', boxShadow: '0 40px 80px rgba(17,24,39,0.22)' }}>
                <BrandLogoMark size={260} animateAt={176} />
                <SpecularSweep startFrame={216} duration={70} borderRadius={72} intensity={0.42} />
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: 16,
                transform: `translateY(${interpolate(wordIn, [0, 1], [44, 0])}px) scale(${interpolate(wordIn, [0, 1], [0.88, 1])})`,
                opacity: interpolate(wordIn, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
              }}
            >
              <span style={{ fontFamily: FONTS.sans, fontSize: 104, fontWeight: 800, letterSpacing: '-0.055em', color: COLORS.ink, lineHeight: 1 }}>
                Pedi<span style={{ color: COLORS.emerald }}>Talk</span>
              </span>
              <span style={{ padding: '10px 20px', borderRadius: 999, backgroundColor: COLORS.ink, color: COLORS.ivory, fontFamily: FONTS.mono, fontSize: 34, fontWeight: 800 }}>2.0</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: FONTS.mono, fontSize: 21, fontWeight: 800, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(17,24,39,0.62)' }}>
              <span style={{ width: 10, height: 10, borderRadius: 999, backgroundColor: COLORS.emerald }} />
              Same heart · New superpowers
              <span style={{ width: 10, height: 10, borderRadius: 999, backgroundColor: COLORS.coral }} />
            </div>
          </div>
        </div>
      ) : null}

      {/* ---------------- SHOWCASE ---------------- */}
      {frame >= 340 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 40,
            backgroundColor: COLORS.ivory,
            transform: `translateY(${showY}%)`,
            borderTopLeftRadius: showRadius,
            borderTopRightRadius: showRadius,
            overflow: 'hidden',
          }}
        >
          <AmbientBackdrop />

          {/* Dynamic chapter header */}
          <div
            style={{
              position: 'absolute',
              top: 122,
              left: 64,
              right: 64,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 12,
              zIndex: 10,
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                padding: '11px 24px',
                borderRadius: 999,
                backgroundColor: COLORS.white,
                border: `1.5px solid ${COLORS.border}`,
                boxShadow: '0 8px 22px rgba(17,24,39,0.06)',
                transform: `translateY(${interpolate(headerP, [0, 1], [20, 0])}px)`,
                opacity: interpolate(headerP, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
              }}
            >
              <span style={{ width: 10, height: 10, borderRadius: 999, backgroundColor: COLORS.emerald }} />
              <span style={{ fontFamily: FONTS.mono, fontSize: 20, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase', color: COLORS.emeraldDeep }}>
                {chapter.eyebrow} · New in 2.0
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              {chapter.lines.map((line, i) => (
                <div
                  key={`${activeIndex}-${i}`}
                  style={{
                    fontFamily: FONTS.sans,
                    fontSize: 78,
                    fontWeight: 800,
                    letterSpacing: '-0.045em',
                    lineHeight: 0.98,
                    color: COLORS.ink,
                    transform: `translateY(${interpolate(spring({ frame: local - i * 5, fps, config: APPLE_SPRING }), [0, 1], [90, 0])}px)`,
                    opacity: interpolate(spring({ frame: local - i * 5, fps, config: APPLE_SPRING }), [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
                  }}
                >
                  {line}
                </div>
              ))}
            </div>
          </div>

          {/* Swapping app showcase card */}
          <div
            key={activeIndex}
            style={{
              position: 'absolute',
              left: 80,
              top: 430,
              width: 920,
              height: 820,
              borderRadius: 46,
              backgroundColor: COLORS.white,
              border: `2px solid ${COLORS.border}`,
              boxShadow: '0 36px 80px rgba(17,24,39,0.14), 0 8px 20px rgba(17,24,39,0.05)',
              padding: 30,
              overflow: 'hidden',
              transform: `translateY(${interpolate(cardP, [0, 1], [70, 0])}px) scale(${interpolate(cardP, [0, 1], [0.95, 1])})`,
              opacity: interpolate(cardP, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
            }}
          >
            <chapter.Content local={local} />
          </div>

          {/* Kinetic caption */}
          <div
            key={`cap-${activeIndex}`}
            style={{
              position: 'absolute',
              top: 1300,
              left: 80,
              right: 80,
              display: 'flex',
              justifyContent: 'center',
              transform: `translateY(${interpolate(capP, [0, 1], [24, 0])}px)`,
              opacity: interpolate(capP, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '18px 30px',
                borderRadius: 28,
                backgroundColor: 'rgba(255,255,255,0.88)',
                border: `1.5px solid ${COLORS.border}`,
                boxShadow: '0 18px 40px rgba(17,24,39,0.10)',
                backdropFilter: 'blur(18px)',
              }}
            >
              <span style={{ width: 11, height: 11, borderRadius: 999, backgroundColor: COLORS.emerald }} />
              <span style={{ fontFamily: FONTS.sans, fontSize: 26, fontWeight: 700, color: COLORS.ink, letterSpacing: '-0.015em' }}>{chapter.caption}</span>
            </div>
          </div>

          {/* Chapter progress pills */}
          <div style={{ position: 'absolute', top: 1432, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 10 }}>
            {CHAPTERS.map((c, i) => (
              <div
                key={c.eyebrow}
                style={{
                  width: i === activeIndex ? 52 : 18,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: i === activeIndex ? COLORS.emerald : i < activeIndex ? 'rgba(5,150,105,0.4)' : COLORS.border,
                }}
              />
            ))}
          </div>

          <SiteFooter />
        </div>
      ) : null}

      {/* ---------------- END CARD: mypeditalk.com ---------------- */}
      <BrandEndCard at={965} tag="PediTalk 2.0 is live" title="Walk into your next checkup ready." />
    </AbsoluteFill>
  )
}
