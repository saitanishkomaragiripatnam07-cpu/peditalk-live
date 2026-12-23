import React from 'react'
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { APPLE_SPRING, COLORS, FONTS, TAP_SPRING } from '../theme'
import { AnimatedCursor, BrandEndCard, CaptionStrip, HighlightStage, HookHeader, SiteFooter, SfxTrack } from '../components/LaunchKit'
import { BrandLogoMark } from '../components/BrandLogo'
import { CheckIcon } from '../components/MotionKit'

const SBAR = {
  en: {
    title: '30-second SBAR script',
    note: 'Read it aloud or hand your phone to the doctor.',
    rows: [
      {
        letter: 'S',
        label: 'Situation',
        text: 'Aarav Patel, age 7 (Child), fever & sore throat for about a week — moderate urgency (5/10).',
      },
      {
        letter: 'B',
        label: 'Background',
        text: 'Allergy: Penicillin. Asthma. Temp 101.2°F. Ibuprofen 100 mg at 2 PM. No trouble breathing.',
      },
      {
        letter: 'A',
        label: 'Assessment',
        text: 'Fever with sore throat, no cough. No safety flags checked. Educational summary — not a diagnosis.',
      },
      {
        letter: 'R',
        label: 'Request',
        text: '1) Is this more likely a virus or strep, and do we need a swab?',
      },
    ],
  },
  es: {
    title: 'Guion SBAR de 30 segundos',
    note: 'Traducción al español para el consultorio. En una emergencia, llame al 911.',
    rows: [
      {
        letter: 'S',
        label: 'Situación',
        text: 'Aarav Patel, edad 7 (Niño/a), fiebre y dolor de garganta por aproximadamente una semana — urgencia moderada (5/10).',
      },
      {
        letter: 'B',
        label: 'Antecedentes',
        text: 'Alergias: Penicilina. Asma. Temperatura 101.2°F. Tomó Ibuprofeno 100 mg a las 2 PM.',
      },
      {
        letter: 'A',
        label: 'Evaluación',
        text: 'Fiebre y dolor de garganta, sin tos. Sin señales de seguridad marcadas. Resumen educativo — no es un diagnóstico.',
      },
      {
        letter: 'R',
        label: 'Solicitud',
        text: '1) ¿Es más probable un virus o estreptococo? ¿Necesitamos un hisopado?',
      },
    ],
  },
} as const

const SbarRow: React.FC<{
  letter: string
  label: string
  text: string
  animateAt?: number
}> = ({ letter, label, text, animateAt }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const p =
    animateAt !== undefined ? spring({ frame: frame - animateAt, fps, config: APPLE_SPRING }) : 1

  return (
    <div
      style={{
        display: 'flex',
        gap: 18,
        padding: '18px 20px',
        borderRadius: 26,
        backgroundColor: COLORS.ivory,
        border: `1.5px solid ${COLORS.border}`,
        opacity: animateAt !== undefined ? interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }) : 1,
        transform: `translateY(${interpolate(p, [0, 1], [18, 0])}px)`,
      }}
    >
      <div
        style={{
          width: 58,
          height: 58,
          flexShrink: 0,
          borderRadius: 18,
          backgroundColor: COLORS.emerald,
          color: COLORS.ivory,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONTS.mono,
          fontSize: 28,
          fontWeight: 800,
        }}
      >
        {letter}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: 14,
            fontWeight: 800,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: COLORS.emeraldDeep,
          }}
        >
          {label}
        </span>
        <span
          style={{
            fontFamily: FONTS.sans,
            fontSize: 23.5,
            fontWeight: 600,
            lineHeight: 1.32,
            color: COLORS.ink,
          }}
        >
          {text}
        </span>
      </div>
    </div>
  )
}

const Field: React.FC<{
  label: string
  value: string
  filled: boolean
  accent?: 'emerald' | 'red' | 'ink'
  popAt?: number
}> = ({ label, value, filled, accent = 'emerald', popAt = 0 }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const pop = spring({ frame: frame - popAt, fps, config: TAP_SPRING })
  const borderColor =
    filled && accent === 'emerald'
      ? COLORS.emerald
      : filled && accent === 'red'
        ? COLORS.red
        : COLORS.border
  const bg =
    filled && accent === 'emerald'
      ? COLORS.emeraldSoft
      : filled && accent === 'red'
        ? COLORS.redSoft
        : COLORS.ivory

  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        padding: '14px 18px',
        borderRadius: 22,
        border: `2.5px solid ${borderColor}`,
        backgroundColor: bg,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        transform: filled ? `scale(${interpolate(pop, [0, 1], [0.93, 1])})` : undefined,
      }}
    >
      <span
        style={{
          fontFamily: FONTS.mono,
          fontSize: 12.5,
          fontWeight: 800,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: filled && accent === 'red' ? COLORS.red : filled ? COLORS.emeraldDeep : COLORS.muted,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: FONTS.sans,
          fontSize: 25,
          fontWeight: 800,
          color: filled ? COLORS.ink : 'rgba(91,97,112,0.55)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {value}
      </span>
    </div>
  )
}

export const HighlightCheckupPass: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const panelIn = spring({ frame: frame - 30, fps, config: APPLE_SPRING })
  const filled = frame >= 108
  const showSbar = frame >= 242
  const es = frame >= 388

  const autofillPop = spring({ frame: frame - 118, fps, config: TAP_SPRING })

  const events = [
    { at: 2, sound: 'whoosh' as const, volume: 0.45 },
    { at: 106, sound: 'click' as const },
    { at: 122, sound: 'pop' as const },
    { at: 230, sound: 'click' as const },
    { at: 240, sound: 'whoosh' as const, volume: 0.6 },
    { at: 388, sound: 'click' as const },
    { at: 397, sound: 'pop' as const },
    { at: 500, sound: 'whoosh' as const },
  ]

  const caption = !filled
    ? 'Save each child once — tap a profile to autofill'
    : !showSbar
      ? 'Name, age, weight, allergy & history fill in one tap'
      : !es
        ? 'Doctor-ready SBAR script, written for you'
        : 'One tap translates the whole script to Spanish'

  return (
    <HighlightStage>
      <SfxTrack events={events} />
      <HookHeader eyebrow="Checkup Pass" lines={['30-Sec', <span key="dp">Doctor <span style={{ color: COLORS.emerald }}>Pass</span></span>]} />

      <div
        style={{
          position: 'absolute',
          left: 80,
          top: 430,
          width: 920,
          transform: `translateY(${interpolate(panelIn, [0, 1], [90, 0])}px) scale(${interpolate(panelIn, [0, 1], [0.93, 1])})`,
          opacity: interpolate(panelIn, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <div
          style={{
            position: 'relative',
            borderRadius: 46,
            backgroundColor: COLORS.white,
            border: `2px solid ${COLORS.border}`,
            boxShadow: '0 36px 80px rgba(17,24,39,0.14), 0 8px 20px rgba(17,24,39,0.05)',
            padding: 30,
            overflow: 'hidden',
          }}
        >
          {!showSbar ? (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {/* Progress header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  paddingBottom: 20,
                  borderBottom: `1.5px solid ${COLORS.border}`,
                }}
              >
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 999,
                    backgroundColor: COLORS.ivory,
                    border: `1.5px solid ${COLORS.border}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: COLORS.muted,
                    fontSize: 24,
                  }}
                >
                  ←
                </div>
                <div style={{ flex: 1, display: 'flex', gap: 10 }}>
                  {['Patient', 'Symptoms', 'Context', 'Urgency'].map((step, i) => (
                    <div key={step} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ height: 8, borderRadius: 999, backgroundColor: COLORS.secondary, overflow: 'hidden' }}>
                        <div
                          style={{
                            height: '100%',
                            width: i === 0 ? '55%' : '0%',
                            borderRadius: 999,
                            backgroundColor: COLORS.emerald,
                          }}
                        />
                      </div>
                      <span
                        style={{
                          fontFamily: FONTS.mono,
                          fontSize: 11.5,
                          fontWeight: 800,
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                          color: i === 0 ? COLORS.emerald : COLORS.muted,
                          textAlign: 'center',
                        }}
                      >
                        {i + 1}. {step}
                      </span>
                    </div>
                  ))}
                </div>
                <span style={{ fontFamily: FONTS.mono, fontSize: 20, fontWeight: 800, color: COLORS.muted, width: 44, textAlign: 'right' }}>
                  1/4
                </span>
              </div>

              {/* Family Profile box */}
              <div
                style={{
                  marginTop: 20,
                  padding: 20,
                  borderRadius: 26,
                  backgroundColor: 'rgba(239,235,228,0.42)',
                  border: `1.5px solid ${COLORS.border}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 14,
                      fontWeight: 800,
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: COLORS.muted,
                    }}
                  >
                    Family profiles
                  </span>
                  {filled ? (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '6px 14px',
                        borderRadius: 999,
                        backgroundColor: COLORS.emerald,
                        color: COLORS.ivory,
                        fontFamily: FONTS.sans,
                        fontSize: 16,
                        fontWeight: 800,
                        transform: `scale(${interpolate(autofillPop, [0, 1], [0.6, 1])})`,
                        opacity: interpolate(autofillPop, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
                      }}
                    >
                      <CheckIcon size={15} color={COLORS.ivory} strokeWidth={3.4} />
                      Autofilled
                    </span>
                  ) : (
                    <span
                      style={{
                        padding: '6px 14px',
                        borderRadius: 999,
                        backgroundColor: COLORS.white,
                        border: `1.5px solid ${COLORS.border}`,
                        fontFamily: FONTS.sans,
                        fontSize: 15,
                        fontWeight: 700,
                        color: COLORS.ink,
                      }}
                    >
                      + Save profile
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 12, marginTop: 14 }}>
                  {[
                    { name: 'Maya', meta: '· 16', active: false },
                    { name: 'Aarav', meta: '· 7 · Child', active: filled },
                  ].map((profile) => (
                    <span
                      key={profile.name}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '11px 20px',
                        borderRadius: 999,
                        border: `2px solid ${profile.active ? COLORS.emerald : COLORS.border}`,
                        backgroundColor: profile.active ? COLORS.emerald : COLORS.white,
                        color: profile.active ? COLORS.ivory : COLORS.ink,
                        fontFamily: FONTS.sans,
                        fontSize: 21,
                        fontWeight: 800,
                        transform: profile.active ? `scale(${interpolate(autofillPop, [0, 1], [0.92, 1])})` : undefined,
                      }}
                    >
                      {profile.active ? <CheckIcon size={17} color={COLORS.ivory} strokeWidth={3.4} /> : null}
                      {profile.name}
                      <span style={{ opacity: 0.72, fontWeight: 600 }}>{profile.meta}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div
                style={{
                  marginTop: 22,
                  fontFamily: FONTS.sans,
                  fontSize: 40,
                  fontWeight: 800,
                  letterSpacing: '-0.035em',
                  color: COLORS.ink,
                }}
              >
                Who is this pass for?
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 18 }}>
                <div style={{ flex: 1.5 }}>
                  <Field label="Patient name" value={filled ? 'Aarav Patel' : 'e.g., Maya Patel'} filled={filled} popAt={108} />
                </div>
                <div style={{ flex: 0.6 }}>
                  <Field label="Age" value={filled ? '7' : '—'} filled={filled} popAt={113} />
                </div>
                <div style={{ flex: 1 }}>
                  <Field label="Weight" value={filled ? '55 lbs' : 'Optional'} filled={filled} popAt={118} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 14 }}>
                <Field
                  label="Known allergies"
                  value={filled ? 'Penicillin' : 'None'}
                  filled={filled}
                  accent="red"
                  popAt={124}
                />
                <Field label="Chronic conditions" value={filled ? 'Asthma' : 'None'} filled={filled} popAt={129} />
              </div>

              <div style={{ marginTop: 22 }}>
                <span
                  style={{
                    fontFamily: FONTS.sans,
                    fontSize: 18,
                    fontWeight: 800,
                    color: COLORS.ink,
                  }}
                >
                  Relationship
                </span>
                <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
                  {['Self / Teen', 'Child', 'Family Member'].map((rel) => {
                    const active = filled ? rel === 'Child' : rel === 'Self / Teen'
                    return (
                      <div
                        key={rel}
                        style={{
                          flex: 1,
                          padding: '17px 8px',
                          borderRadius: 20,
                          textAlign: 'center',
                          border: `2px solid ${active ? COLORS.emerald : COLORS.border}`,
                          backgroundColor: active ? COLORS.emerald : COLORS.ivory,
                          color: active ? COLORS.ivory : COLORS.ink,
                          fontFamily: FONTS.sans,
                          fontWeight: 800,
                          fontSize: 20,
                        }}
                      >
                        {rel}
                      </div>
                    )
                  })}
                </div>
              </div>

              <div
                style={{
                  marginTop: 24,
                  height: 78,
                  borderRadius: 999,
                  backgroundColor: COLORS.ink,
                  color: COLORS.ivory,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONTS.sans,
                  fontSize: 27,
                  fontWeight: 800,
                  boxShadow: '0 16px 34px rgba(17,24,39,0.18)',
                }}
              >
                Next: Select all symptoms →
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {/* SBAR header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <BrandLogoMark size={48} />
                  <div>
                    <div style={{ fontFamily: FONTS.sans, fontSize: 26, fontWeight: 800, color: COLORS.ink, lineHeight: 1.05 }}>
                      PediTalk Pass
                    </div>
                    <div style={{ fontFamily: FONTS.sans, fontSize: 17, fontWeight: 600, color: COLORS.muted, marginTop: 2 }}>
                      Aarav Patel · Age 7 · 55 lbs · Child
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    borderRadius: 999,
                    padding: 4,
                    backgroundColor: COLORS.secondary,
                    border: `1.5px solid ${COLORS.border}`,
                    fontFamily: FONTS.sans,
                    fontSize: 19,
                    fontWeight: 800,
                  }}
                >
                  <span
                    style={{
                      padding: '9px 16px',
                      borderRadius: 999,
                      backgroundColor: !es ? COLORS.emerald : 'transparent',
                      color: !es ? COLORS.ivory : COLORS.muted,
                    }}
                  >
                    EN
                  </span>
                  <span style={{ color: COLORS.muted, opacity: 0.5, fontSize: 16 }}>|</span>
                  <span
                    style={{
                      padding: '9px 16px',
                      borderRadius: 999,
                      backgroundColor: es ? COLORS.emerald : 'transparent',
                      color: es ? COLORS.ivory : COLORS.muted,
                    }}
                  >
                    ES
                  </span>
                </div>
              </div>

              <div style={{ marginTop: 16 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONTS.sans, fontSize: 34, fontWeight: 800, letterSpacing: '-0.03em', color: COLORS.ink }}>
                    {es ? SBAR.es.title : SBAR.en.title}
                  </span>
                  <span style={{ fontFamily: FONTS.mono, fontSize: 16, fontWeight: 800, color: COLORS.muted }}>PT-4M8Q</span>
                </div>
                <div style={{ marginTop: 6, fontFamily: FONTS.sans, fontSize: 17.5, fontWeight: 600, color: es ? COLORS.emeraldDeep : COLORS.muted }}>
                  {es ? SBAR.es.note : SBAR.en.note}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
                {(es ? SBAR.es.rows : SBAR.en.rows).map((row, i) => (
                  <SbarRow
                    key={`${es ? 'es' : 'en'}-${row.letter}`}
                    letter={row.letter}
                    label={row.label}
                    text={row.text}
                    animateAt={es ? 388 + i * 4 : undefined}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <AnimatedCursor
          color={COLORS.emerald}
          visibleFrom={36}
          hideAt={470}
          path={[
            { at: 36, x: 950, y: 360 },
            { at: 96, x: 319, y: 215 },
            { at: 196, x: 319, y: 215 },
            { at: 218, x: 470, y: 698 },
            { at: 242, x: 470, y: 698 },
            { at: 368, x: 830, y: 56 },
          ]}
          taps={[{ at: 106 }, { at: 230 }, { at: 388 }]}
        />
      </div>

      <CaptionStrip text={caption} />
      <SiteFooter />
      <BrandEndCard at={500} tag="Checkup Pass" title="A calmer 15-minute visit starts here." />
    </HighlightStage>
  )
}
