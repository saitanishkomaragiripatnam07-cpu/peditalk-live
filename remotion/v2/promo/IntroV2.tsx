import React from 'react'
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { COLORS, FONTS, SAFE } from '../../theme'
import { AmbientBackdrop } from '../../components/MotionKit'
import { SfxTrack, type SfxEvent } from '../../components/LaunchKit'

export const INTRO_FRAMES = 180 // 3.0s @ 60fps

const INTRO_SFX: SfxEvent[] = [
  { at: 2, sound: 'whoosh', volume: 0.6 },
  { at: 8, sound: 'pop', volume: 0.7 },
]

/** Snappy, high-energy 3s intro: spring pop headline, emerald pulse rings + accent line. */
export const IntroV2: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const pop = spring({ frame: frame - 6, fps, config: { mass: 0.6, stiffness: 240, damping: 14 } })
  const line = spring({ frame: frame - 14, fps, config: { mass: 0.7, stiffness: 220, damping: 20 } })
  const badge = spring({ frame: frame - 22, fps, config: { mass: 0.7, stiffness: 220, damping: 18 } })

  const exit = interpolate(frame, [INTRO_FRAMES - 14, INTRO_FRAMES], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })

  // Subtle emerald pulse rings behind the headline
  const ringT = interpolate(frame, [0, 72], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const ring2T = interpolate(frame, [14, 86], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const ringOpacity = (t: number) => interpolate(t, [0, 0.15, 1], [0, 0.32, 0], { extrapolateRight: 'clamp' })

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.ivory, overflow: 'hidden' }}>
      <SfxTrack events={INTRO_SFX} />
      <AmbientBackdrop />

      {/* Emerald pulse rings */}
      {[ringT, ring2T].map((t, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: '50%',
            top: '46%',
            width: 620,
            height: 620,
            marginLeft: -310,
            marginTop: -310,
            borderRadius: '50%',
            border: `3px solid ${COLORS.emerald}`,
            opacity: ringOpacity(t),
            transform: `scale(${interpolate(t, [0, 1], [0.55, 1.45])})`,
          }}
        />
      ))}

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
          gap: 34,
          opacity: interpolate(exit, [0, 1], [1, 0]),
          transform: `scale(${interpolate(exit, [0, 1], [1, 1.06])})`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '14px 26px',
            borderRadius: 999,
            backgroundColor: COLORS.emeraldSoft,
            border: `1.5px solid ${COLORS.emerald}33`,
            opacity: interpolate(badge, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `translateY(${interpolate(badge, [0, 1], [18, 0])}px) scale(${interpolate(badge, [0, 1], [0.85, 1])})`,
          }}
        >
          <span style={{ width: 14, height: 14, borderRadius: 999, backgroundColor: COLORS.emerald }} />
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: '0.06em',
              color: COLORS.emeraldDeep,
              textTransform: 'uppercase',
            }}
          >
            Pediatric visit prep
          </span>
        </div>

        <div
          style={{
            fontFamily: FONTS.sans,
            fontSize: 132,
            fontWeight: 800,
            letterSpacing: '-0.055em',
            lineHeight: 0.98,
            color: COLORS.ink,
            textAlign: 'center',
            opacity: interpolate(pop, [0, 0.25], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `scale(${interpolate(pop, [0, 1], [0.55, 1])})`,
          }}
        >
          PediTalk V2
          <br />
          is here!
        </div>

        {/* Emerald accent line */}
        <div
          style={{
            width: 360,
            height: 10,
            borderRadius: 999,
            backgroundColor: COLORS.emerald,
            transform: `scaleX(${interpolate(line, [0, 1], [0, 1])})`,
            transformOrigin: 'center',
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
