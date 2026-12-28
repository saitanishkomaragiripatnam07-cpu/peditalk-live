import React from 'react'
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { APPLE_SPRING, COLORS, FONTS, SAFE } from '../theme'
import { AmbientBackdrop, EcgWaveform, MaskedLine, PillEyebrow } from '../components/MotionKit'

/**
 * ACT 1 — Scroll-Stopping Hook (0–5s, 300 frames @ 60fps)
 * Deep-ink dramatic opening → rapid kinetic Apple typography → ECG pulse → wipe into Warm Ivory.
 */
export const Act1Hook: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  // Dramatic 3-beat countdown hook
  const beat1 = spring({ frame: frame - 10, fps, config: APPLE_SPRING })
  const beat2 = spring({ frame: frame - 55, fps, config: APPLE_SPRING })
  const beat3 = spring({ frame: frame - 100, fps, config: APPLE_SPRING })
  const revealLine = spring({ frame: frame - 175, fps, config: APPLE_SPRING })

  // Subtle camera push-in throughout act
  const camScale = interpolate(frame, [0, 260, 300], [1, 1.05, 1.12], {
    extrapolateRight: 'clamp',
  })

  // Crisp iris/wipe transition out to ivory
  const wipe = spring({ frame: frame - 268, fps, config: { mass: 0.9, stiffness: 160, damping: 24 } })
  const wipeY = interpolate(wipe, [0, 1], [100, 0])

  const beats = [
    { label: '15 minutes.', sub: 'One rushed exam room.', p: beat1, color: COLORS.ivory, delay: 10 },
    { label: '4 questions.', sub: 'Forgotten the second the door opens.', p: beat2, color: COLORS.coral, delay: 55 },
    { label: '1 anxious mind.', sub: 'Trying to remember every detail.', p: beat3, color: COLORS.emeraldLight, delay: 100 },
  ]

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.ink, overflow: 'hidden' }}>
      <AmbientBackdrop dark />

      <AbsoluteFill
        style={{
          paddingTop: SAFE.top,
          paddingBottom: SAFE.bottom,
          paddingLeft: SAFE.left,
          paddingRight: SAFE.right,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
          gap: 44,
          transform: `scale(${camScale})`,
        }}
      >
        <PillEyebrow text="Every parent knows this feeling" delay={2} dark accent={COLORS.coral} />

        {/* Fast stacked kinetic typography */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 36, width: '100%' }}>
          {beats.map((b) => (
            <div key={b.label} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <MaskedLine
                delay={b.delay}
                distance={125}
                style={{
                  fontFamily: FONTS.sans,
                  fontSize: 96,
                  fontWeight: 800,
                  letterSpacing: '-0.045em',
                  color: b.color,
                  lineHeight: 0.98,
                }}
              >
                {b.label}
              </MaskedLine>
              <div
                style={{
                  overflow: 'hidden',
                  opacity: interpolate(b.p, [0, 0.5], [0, 1], { extrapolateRight: 'clamp' }),
                  transform: `translateY(${interpolate(b.p, [0, 1], [18, 0])}px)`,
                }}
              >
                <span
                  style={{
                    fontFamily: FONTS.sans,
                    fontSize: 34,
                    fontWeight: 500,
                    color: 'rgba(250,248,245,0.72)',
                    letterSpacing: '-0.01em',
                  }}
                >
                  {b.sub}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Live ECG pulse line */}
        <div style={{ width: '100%', marginTop: 8 }}>
          <EcgWaveform startFrame={110} duration={110} color={COLORS.emeraldLight} width={926} height={96} strokeWidth={7} />
        </div>

        {/* Final punchline */}
        <div
          style={{
            padding: '22px 34px',
            borderRadius: 28,
            backgroundColor: 'rgba(250,248,245,0.08)',
            border: '1.5px solid rgba(250,248,245,0.18)',
            transform: `translateY(${interpolate(revealLine, [0, 1], [48, 0])}px) scale(${interpolate(revealLine, [0, 1], [0.92, 1])})`,
            opacity: interpolate(revealLine, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <span
            style={{
              fontFamily: FONTS.sans,
              fontSize: 44,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color: COLORS.ivory,
            }}
          >
            There&apos;s a calmer way to walk in.
          </span>
        </div>
      </AbsoluteFill>

      {/* Clean upward Warm Ivory sheet wipe into Act 2 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: COLORS.ivory,
          transform: `translateY(${wipeY}%)`,
          borderTopLeftRadius: wipe > 0.02 && wipe < 0.99 ? 56 : 0,
          borderTopRightRadius: wipe > 0.02 && wipe < 0.99 ? 56 : 0,
        }}
      />
    </AbsoluteFill>
  )
}
