import React from 'react'
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { APPLE_SPRING, COLORS, FONTS, SAFE } from '../theme'
import { AmbientBackdrop, CheckIcon, GlassBadge, MaskedLine, PillEyebrow, SpecularSweep } from '../components/MotionKit'

/**
 * ACT 4 — The Outcome & Peace of Mind (45–53s, 480 frames @ 60fps)
 * Calm, spacious resolution showing organized, confident pediatric checkups.
 */
export const Act4Outcome: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const heroCard = spring({ frame: frame - 145, fps, config: APPLE_SPRING })

  const outcomes = [
    { text: 'No forgotten questions.', delay: 22 },
    { text: 'Every symptom & allergy heard.', delay: 56 },
    { text: 'Urgency clear at a glance.', delay: 90 },
  ]

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AmbientBackdrop />

      <AbsoluteFill
        style={{
          paddingTop: SAFE.top,
          paddingBottom: SAFE.bottom,
          paddingLeft: SAFE.left,
          paddingRight: SAFE.right,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 36,
        }}
      >
        <PillEyebrow text="Peace of mind" delay={0} accent={COLORS.emerald} />

        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <MaskedLine
            delay={6}
            style={{
              fontFamily: FONTS.sans,
              fontSize: 78,
              fontWeight: 800,
              letterSpacing: '-0.045em',
              color: COLORS.ink,
              lineHeight: 1.02,
            }}
          >
            Calmer visits.
          </MaskedLine>
          <MaskedLine
            delay={18}
            style={{
              fontFamily: FONTS.sans,
              fontSize: 78,
              fontWeight: 800,
              letterSpacing: '-0.045em',
              color: COLORS.emerald,
              lineHeight: 1.02,
            }}
          >
            Confident care.
          </MaskedLine>
        </div>

        {/* Crisp Checkmark Outcome Pills */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: '100%', maxWidth: 800 }}>
          {outcomes.map((item) => {
            const p = spring({ frame: frame - item.delay, fps, config: APPLE_SPRING })
            return (
              <div
                key={item.text}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 22,
                  padding: '24px 30px',
                  borderRadius: 30,
                  backgroundColor: COLORS.white,
                  border: `2px solid ${COLORS.border}`,
                  boxShadow: '0 16px 40px rgba(17,24,39,0.08)',
                  transform: `translateX(${interpolate(p, [0, 1], [-55, 0])}px) scale(${interpolate(p, [0, 1], [0.94, 1])})`,
                  opacity: interpolate(p, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 999,
                    backgroundColor: COLORS.emerald,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <CheckIcon size={28} color={COLORS.ivory} strokeWidth={3.5} />
                </div>
                <span style={{ fontFamily: FONTS.sans, fontSize: 36, fontWeight: 800, color: COLORS.ink, letterSpacing: '-0.025em' }}>
                  {item.text}
                </span>
              </div>
            )
          })}
        </div>

        {/* Center Emerald Promise Card */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: 820,
            borderRadius: 40,
            backgroundColor: COLORS.emerald,
            color: COLORS.ivory,
            padding: '38px 42px',
            textAlign: 'center',
            boxShadow: '0 32px 72px rgba(5,150,105,0.32)',
            transform: `translateY(${interpolate(heroCard, [0, 1], [60, 0])}px) scale(${interpolate(heroCard, [0, 1], [0.9, 1])})`,
            opacity: interpolate(heroCard, [0, 0.28], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <div style={{ fontFamily: FONTS.sans, fontSize: 38, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.2 }}>
            So your pediatrician can spend more time listening — and less time guessing.
          </div>
          <SpecularSweep startFrame={210} duration={70} borderRadius={40} intensity={0.3} />
        </div>

        <GlassBadge delay={240} floatOffset={15}>
          <span style={{ fontFamily: FONTS.mono, fontSize: 20, fontWeight: 700, color: COLORS.muted }}>
            100% Free · Stored locally · Private by design
          </span>
        </GlassBadge>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
