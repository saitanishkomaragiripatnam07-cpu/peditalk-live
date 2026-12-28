import React from 'react'
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { Apple, Bone, Brain, Ear, HeartPulse, Mic, Moon, Wind } from 'lucide-react'
import { APPLE_SPRING, COLORS, FONTS } from '../theme'
import { AnimatedCursor, BrandEndCard, CaptionStrip, HighlightStage, HookHeader, SiteFooter, SfxTrack } from '../components/LaunchKit'
import { CheckIcon } from '../components/MotionKit'

const SYSTEMS = [
  { id: 'head', label: 'Head & Ears', short: 'Ears, eyes, headaches', Icon: Ear },
  { id: 'throat', label: 'Throat & Sinuses', short: 'Tonsils, glands', Icon: Mic },
  { id: 'lungs', label: 'Lungs & Breathing', short: 'Cough, wheeze, oxygen', Icon: Wind },
  { id: 'heart', label: 'Heart & Vitals', short: 'Pulse, pressure, temp', Icon: HeartPulse },
  { id: 'stomach', label: 'Stomach & Digestion', short: 'Belly, appetite', Icon: Apple },
  { id: 'sleep', label: 'Energy & Sleep', short: 'Tiredness, focus', Icon: Moon },
  { id: 'sports', label: 'Sports & Joints', short: 'Sprains, growth', Icon: Bone },
  { id: 'stress', label: 'Stress & Focus', short: 'Mood, worry, school', Icon: Brain },
]

const RED_FLAGS = [
  'Struggling to breathe, speaking in short words, or grunting',
  'Lips, tongue, or face turning blue or gray',
  'A rescue inhaler is not helping, or you need it more often than usual',
]

export const HighlightBodyGuide: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const panelIn = spring({ frame: frame - 30, fps, config: APPLE_SPRING })
  const selected = frame >= 140
  const sheetIn = spring({ frame: frame - 148, fps, config: { mass: 0.9, stiffness: 200, damping: 26 } })
  const added = frame >= 268
  const addedPop = spring({ frame: frame - 268, fps, config: APPLE_SPRING })
  const addedPill = spring({ frame: frame - 272, fps, config: APPLE_SPRING })

  const events = [
    { at: 2, sound: 'whoosh' as const, volume: 0.45 },
    { at: 140, sound: 'click' as const },
    { at: 150, sound: 'whoosh' as const, volume: 0.55 },
    { at: 268, sound: 'click' as const },
    { at: 278, sound: 'pop' as const },
    { at: 500, sound: 'whoosh' as const },
  ]

  const caption = !selected
    ? 'Tap any body system to see what the doctor checks'
    : !added
      ? 'Red flags, questions, and home comfort — in one place'
      : 'One tap adds the concern and question to your pass'

  const active = SYSTEMS[2]

  return (
    <HighlightStage>
      <SfxTrack events={events} />
      <HookHeader eyebrow="Body Guide" lines={['Tap Where', <span key="ih">It <span style={{ color: COLORS.emerald }}>Hurts</span></span>]} />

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
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 15,
                fontWeight: 800,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: COLORS.emeraldDeep,
              }}
            >
              Body Guide · 8 systems
            </span>
            <span
              style={{
                padding: '7px 15px',
                borderRadius: 999,
                backgroundColor: COLORS.ivory,
                border: `1.5px solid ${COLORS.border}`,
                fontFamily: FONTS.sans,
                fontSize: 16,
                fontWeight: 700,
                color: COLORS.muted,
              }}
            >
              Plain words · real red flags
            </span>
          </div>
          <div
            style={{
              marginTop: 12,
              fontFamily: FONTS.sans,
              fontSize: 40,
              fontWeight: 800,
              letterSpacing: '-0.035em',
              color: COLORS.ink,
            }}
          >
            Where does it hurt?
          </div>

          {/* 4 x 2 system grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginTop: 20 }}>
            {SYSTEMS.map((system) => {
              const isActive = system.id === active.id && selected
              const Icon = system.Icon
              return (
                <div
                  key={system.id}
                  style={{
                    height: 200,
                    borderRadius: 26,
                    border: `2px solid ${isActive ? COLORS.emerald : COLORS.border}`,
                    backgroundColor: isActive ? COLORS.emerald : COLORS.ivory,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 10,
                    padding: '0 10px',
                    textAlign: 'center',
                    transform: isActive ? `scale(${interpolate(spring({ frame: frame - 140, fps, config: APPLE_SPRING }), [0, 1], [1.06, 1])})` : undefined,
                    boxShadow: isActive ? '0 18px 36px rgba(5,150,105,0.28)' : undefined,
                  }}
                >
                  <div
                    style={{
                      width: 62,
                      height: 62,
                      borderRadius: 20,
                      backgroundColor: isActive ? 'rgba(250,248,245,0.2)' : 'rgba(249,115,22,0.14)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={30} color={isActive ? COLORS.ivory : COLORS.coral} strokeWidth={2.4} />
                  </div>
                  <span
                    style={{
                      fontFamily: FONTS.sans,
                      fontSize: 19,
                      fontWeight: 800,
                      lineHeight: 1.08,
                      letterSpacing: '-0.02em',
                      color: isActive ? COLORS.ivory : COLORS.ink,
                    }}
                  >
                    {system.label}
                  </span>
                  <span
                    style={{
                      fontFamily: FONTS.sans,
                      fontSize: 13.5,
                      fontWeight: 600,
                      lineHeight: 1.15,
                      color: isActive ? 'rgba(250,248,245,0.82)' : COLORS.muted,
                    }}
                  >
                    {system.short}
                  </span>
                </div>
              )
            })}
          </div>

          {/* Drill-down sheet */}
          {selected ? (
            <div
              style={{
                position: 'absolute',
                left: 26,
                right: 26,
                top: 150,
                borderRadius: 34,
                backgroundColor: COLORS.white,
                border: `2px solid ${COLORS.border}`,
                boxShadow: '0 24px 60px rgba(17,24,39,0.16)',
                padding: 26,
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                transform: `translateY(${interpolate(sheetIn, [0, 1], [80, 0])}px) scale(${interpolate(sheetIn, [0, 1], [0.95, 1])})`,
                opacity: interpolate(sheetIn, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 999,
                    backgroundColor: COLORS.secondary,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 21,
                    fontWeight: 800,
                    color: COLORS.ink,
                  }}
                >
                  ←
                </div>
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 18,
                    backgroundColor: COLORS.emerald,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Wind size={26} color={COLORS.ivory} strokeWidth={2.4} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: COLORS.emeraldDeep }}>
                    Lungs &amp; Breathing
                  </span>
                  <span style={{ fontFamily: FONTS.sans, fontSize: 29, fontWeight: 800, letterSpacing: '-0.03em', color: COLORS.ink, lineHeight: 1.05 }}>
                    Cough, wheeze, oxygen
                  </span>
                </div>
                {added ? (
                  <span
                    style={{
                      marginLeft: 'auto',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '8px 16px',
                      borderRadius: 999,
                      backgroundColor: COLORS.emerald,
                      color: COLORS.ivory,
                      fontFamily: FONTS.sans,
                      fontSize: 16,
                      fontWeight: 800,
                      transform: `scale(${interpolate(addedPill, [0, 1], [0.6, 1])})`,
                      opacity: interpolate(addedPill, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
                    }}
                  >
                    <CheckIcon size={15} color={COLORS.ivory} strokeWidth={3.4} />
                    Added to pass
                  </span>
                ) : null}
              </div>

              {/* What the doctor checks */}
              <div
                style={{
                  padding: '14px 18px',
                  borderRadius: 22,
                  backgroundColor: COLORS.ivory,
                  border: `1.5px solid ${COLORS.border}`,
                }}
              >
                <div style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: COLORS.muted }}>
                  What the doctor checks
                </div>
                <div style={{ marginTop: 5, fontFamily: FONTS.sans, fontSize: 20.5, fontWeight: 600, lineHeight: 1.32, color: COLORS.ink }}>
                  Listens with a stethoscope, counts breaths, and may clip a pulse ox on a finger.
                </div>
              </div>

              {/* Red flags */}
              <div
                style={{
                  padding: '16px 18px',
                  borderRadius: 24,
                  backgroundColor: COLORS.redSoft,
                  border: `2px solid rgba(220,38,38,0.35)`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ fontFamily: FONTS.mono, fontSize: 14, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: COLORS.red }}>
                  ▲ Red flags — urgent care today
                </div>
                {RED_FLAGS.map((flag) => (
                  <div key={flag} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{ width: 9, height: 9, borderRadius: 999, backgroundColor: COLORS.red, marginTop: 9, flexShrink: 0 }} />
                    <span style={{ fontFamily: FONTS.sans, fontSize: 19.5, fontWeight: 600, lineHeight: 1.28, color: '#450A0A' }}>{flag}</span>
                  </div>
                ))}
              </div>

              {/* Question row */}
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: 22,
                  backgroundColor: COLORS.emeraldSoft,
                  border: `1.5px solid rgba(5,150,105,0.25)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <span style={{ fontFamily: FONTS.sans, fontSize: 19, fontWeight: 700, lineHeight: 1.28, color: COLORS.ink }}>
                  “Could this be asthma or allergies, and how do we test for it?”
                </span>
                <span
                  style={{
                    flexShrink: 0,
                    padding: '9px 15px',
                    borderRadius: 999,
                    backgroundColor: COLORS.ink,
                    color: COLORS.ivory,
                    fontFamily: FONTS.sans,
                    fontSize: 15.5,
                    fontWeight: 800,
                  }}
                >
                  Add to Pass
                </span>
              </div>

              {/* Main CTA */}
              <div
                style={{
                  marginTop: 2,
                  height: 74,
                  borderRadius: 999,
                  backgroundColor: added ? COLORS.emerald : COLORS.ink,
                  color: COLORS.ivory,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  fontFamily: FONTS.sans,
                  fontSize: 24,
                  fontWeight: 800,
                  boxShadow: added ? '0 16px 34px rgba(5,150,105,0.3)' : '0 16px 34px rgba(17,24,39,0.18)',
                  transform: `scale(${interpolate(addedPop, [0, 1], [0.95, 1])})`,
                }}
              >
                {added ? <CheckIcon size={24} color={COLORS.ivory} strokeWidth={3.2} /> : null}
                {added ? 'Added to My Checkup Pass' : '+ Add This Concern to My Checkup Pass'}
              </div>
            </div>
          ) : null}
        </div>

        <AnimatedCursor
          color={COLORS.emerald}
          visibleFrom={36}
          hideAt={410}
          path={[
            { at: 36, x: 950, y: 380 },
            { at: 130, x: 569, y: 260 },
            { at: 168, x: 569, y: 260 },
            { at: 232, x: 460, y: 695 },
          ]}
          taps={[{ at: 140 }, { at: 268 }]}
        />
      </div>

      <CaptionStrip text={caption} />
      <SiteFooter />
      <BrandEndCard at={500} tag="Body Guide" title="Know the red flags before you need them." />
    </HighlightStage>
  )
}
