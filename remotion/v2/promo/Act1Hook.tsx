import React from 'react'
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { APPLE_SPRING, COLORS, FONTS, SAFE } from '../../theme'
import { AmbientBackdrop, EcgWaveform, MaskedLine, PillEyebrow } from '../../components/MotionKit'
import { BrandLogoMark } from '../../components/BrandLogo'
import { SfxTrack, type SfxEvent } from '../../components/LaunchKit'

const HOOK_SFX: SfxEvent[] = [
  { at: 4, sound: 'whoosh' },
  { at: 12, sound: 'pop', volume: 0.5 },
  { at: 62, sound: 'pop', volume: 0.5 },
  { at: 112, sound: 'pop', volume: 0.55 },
  { at: 224, sound: 'pop', volume: 0.6 },
  { at: 302, sound: 'whoosh', volume: 0.8 },
  { at: 338, sound: 'pop', volume: 0.6 },
]

const BEATS = [
  { label: 'Rushed visit?', sub: '15 minutes. One rushed exam room.', color: COLORS.ivory, delay: 10 },
  { label: 'Forgotten questions?', sub: 'Gone the second the door opens.', color: COLORS.coral, delay: 60 },
  { label: 'Try a calmer way.', sub: 'One pass. Every question in hand.', color: COLORS.emeraldLight, delay: 110 },
]

/**
 * ACT 1 — 0-8s. V1-style deep-ink hook with masked lines and an ECG pulse,
 * then a warm ivory sheet wipe into the PediTalk opener.
 */
export const Act1Hook: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const wipe = spring({ frame: frame - 300, fps, config: { mass: 0.9, stiffness: 150, damping: 24 } })
  const wipeY = interpolate(wipe, [0, 1], [100, 0])
  const camScale = interpolate(frame, [0, 300], [1, 1.05], { extrapolateRight: 'clamp' })
  const punch = spring({ frame: frame - 224, fps, config: APPLE_SPRING })
  const urlIn = spring({ frame: frame - 372, fps, config: APPLE_SPRING })

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.ink, overflow: 'hidden' }}>
      <SfxTrack events={HOOK_SFX} />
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
          gap: 34,
          transform: `scale(${camScale})`,
        }}
      >
        <PillEyebrow text="Every parent knows this feeling" delay={2} dark accent={COLORS.coral} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, width: '100%' }}>
          {BEATS.map((b) => {
            const sub = spring({ frame: frame - b.delay - 6, fps, config: APPLE_SPRING })
            return (
              <div key={b.label} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <MaskedLine
                  delay={b.delay}
                  distance={125}
                  style={{
                    fontFamily: FONTS.sans,
                    fontSize: 86,
                    fontWeight: 800,
                    letterSpacing: '-0.045em',
                    color: b.color,
                    lineHeight: 1,
                  }}
                >
                  {b.label}
                </MaskedLine>
                <div
                  style={{
                    opacity: interpolate(sub, [0, 0.5], [0, 1], { extrapolateRight: 'clamp' }),
                    transform: `translateY(${interpolate(sub, [0, 1], [16, 0])}px)`,
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONTS.sans,
                      fontSize: 30,
                      fontWeight: 500,
                      color: 'rgba(250,248,245,0.72)',
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {b.sub}
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        <div style={{ width: '100%' }}>
          <EcgWaveform startFrame={120} duration={110} color={COLORS.emeraldLight} width={880} height={92} strokeWidth={7} />
        </div>

        <div
          style={{
            padding: '20px 30px',
            borderRadius: 26,
            backgroundColor: 'rgba(250,248,245,0.08)',
            border: '1.5px solid rgba(250,248,245,0.18)',
            transform: `translateY(${interpolate(punch, [0, 1], [44, 0])}px) scale(${interpolate(punch, [0, 1], [0.92, 1])})`,
            opacity: interpolate(punch, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <span style={{ fontFamily: FONTS.sans, fontSize: 38, fontWeight: 800, letterSpacing: '-0.03em', color: COLORS.ivory }}>
            There&apos;s a calmer way to walk in.
          </span>
        </div>
      </AbsoluteFill>

      {/* Warm ivory sheet wipe + PediTalk opener */}
      <AbsoluteFill
        style={{
          backgroundColor: COLORS.ivory,
          transform: `translateY(${wipeY}%)`,
          borderTopLeftRadius: wipe > 0.02 && wipe < 0.99 ? 56 : 0,
          borderTopRightRadius: wipe > 0.02 && wipe < 0.99 ? 56 : 0,
          overflow: 'hidden',
        }}
      >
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
            gap: 26,
          }}
        >
          <PillEyebrow text="Pediatric visit prep · V2" delay={322} accent={COLORS.emerald} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
            <BrandLogoMark size={164} animateAt={326} />
            <span style={{ fontFamily: FONTS.sans, fontSize: 108, fontWeight: 800, letterSpacing: '-0.05em', color: COLORS.ink }}>
              Pedi<span style={{ color: COLORS.emerald }}>Talk</span>
            </span>
          </div>
          <MaskedLine
            delay={350}
            style={{
              fontFamily: FONTS.sans,
              fontSize: 46,
              fontWeight: 700,
              letterSpacing: '-0.03em',
              color: COLORS.ink,
              textAlign: 'center',
            }}
          >
            Walk into your next checkup <span style={{ color: COLORS.emerald }}>ready.</span>
          </MaskedLine>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 22,
              fontWeight: 700,
              color: COLORS.muted,
              letterSpacing: '0.04em',
              opacity: interpolate(urlIn, [0, 0.5], [0, 1], { extrapolateRight: 'clamp' }),
              transform: `translateY(${interpolate(urlIn, [0, 1], [16, 0])}px)`,
            }}
          >
            mypeditalk.com · Free · No login
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
