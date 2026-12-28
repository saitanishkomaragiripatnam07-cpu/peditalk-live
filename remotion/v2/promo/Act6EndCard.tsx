import React from 'react'
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { APPLE_SPRING, COLORS, FONTS, SAFE } from '../../theme'
import { MaskedLine, PillEyebrow, SpecularSweep } from '../../components/MotionKit'
import { BrandLogoMark } from '../../components/BrandLogo'
import { SfxTrack, type SfxEvent } from '../../components/LaunchKit'
import { INSTAGRAM_HANDLE, IvoryStage } from './shared'

const END_SFX: SfxEvent[] = [
  { at: 2, sound: 'whoosh', volume: 0.5 },
  { at: 24, sound: 'pop', volume: 0.7 },
  { at: 58, sound: 'pop', volume: 0.6 },
  { at: 78, sound: 'pop', volume: 0.5 },
]

/**
 * ACT 6 — 62-70s. Clean end card: logo + wordmark, mypeditalk.com, Instagram
 * handle, clarity line, and the short educational / 911 disclaimer.
 */
export const Act6EndCard: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const zoom = spring({ frame, fps, config: APPLE_SPRING })
  const wordIn = spring({ frame: frame - 20, fps, config: APPLE_SPRING })
  const ctaIn = spring({ frame: frame - 58, fps, config: APPLE_SPRING })
  const handleIn = spring({ frame: frame - 76, fps, config: APPLE_SPRING })
  const ringP = interpolate(frame, [10, 100], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const stageScale = interpolate(zoom, [0, 1], [1.08, 1])

  return (
    <IvoryStage>
      <SfxTrack events={END_SFX} />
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
          gap: 22,
          transform: `scale(${stageScale})`,
        }}
      >
        <PillEyebrow text="PediTalk V2" delay={2} accent={COLORS.emerald} />

        <div style={{ position: 'relative', width: 246, height: 246, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              position: 'absolute',
              width: 200,
              height: 200,
              borderRadius: 62,
              border: `3px solid ${COLORS.emerald}`,
              transform: `scale(${1 + ringP * 0.55})`,
              opacity: (1 - ringP) * 0.5,
            }}
          />
          <div
            style={{
              position: 'absolute',
              width: 200,
              height: 200,
              borderRadius: 62,
              border: `2px solid ${COLORS.ink}`,
              transform: `scale(${1 + ringP * 0.95})`,
              opacity: (1 - ringP) * 0.18,
            }}
          />
          <div style={{ position: 'relative', borderRadius: 52, overflow: 'hidden', boxShadow: '0 30px 64px rgba(17,24,39,0.22)' }}>
            <BrandLogoMark size={186} animateAt={6} />
            <SpecularSweep startFrame={52} duration={64} borderRadius={52} intensity={0.4} />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            transform: `translateY(${interpolate(wordIn, [0, 1], [30, 0])}px)`,
            opacity: interpolate(wordIn, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <span style={{ fontFamily: FONTS.sans, fontSize: 96, fontWeight: 800, letterSpacing: '-0.05em', color: COLORS.ink, lineHeight: 1 }}>
            Pedi
          </span>
          <span style={{ fontFamily: FONTS.sans, fontSize: 96, fontWeight: 800, letterSpacing: '-0.05em', color: COLORS.emerald, lineHeight: 1 }}>
            Talk
          </span>
        </div>

        <MaskedLine
          delay={30}
          style={{
            fontFamily: FONTS.sans,
            fontSize: 42,
            fontWeight: 700,
            letterSpacing: '-0.03em',
            color: COLORS.ink,
            textAlign: 'center',
            lineHeight: 1.15,
          }}
        >
          Walk into your next checkup <span style={{ color: COLORS.emerald }}>ready.</span>
        </MaskedLine>

        <div
          style={{
            position: 'relative',
            marginTop: 6,
            padding: '24px 50px',
            borderRadius: 999,
            backgroundColor: COLORS.ink,
            color: COLORS.ivory,
            boxShadow: '0 26px 56px rgba(17,24,39,0.26)',
            transform: `translateY(${interpolate(ctaIn, [0, 1], [40, 0])}px) scale(${interpolate(ctaIn, [0, 1], [0.86, 1])})`,
            opacity: interpolate(ctaIn, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <span style={{ fontFamily: FONTS.mono, fontSize: 40, fontWeight: 700, letterSpacing: '-0.01em' }}>mypeditalk.com</span>
          <SpecularSweep startFrame={100} duration={64} borderRadius={999} intensity={0.42} />
          <SpecularSweep startFrame={260} duration={64} borderRadius={999} intensity={0.38} />
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '14px 28px',
            borderRadius: 999,
            backgroundColor: COLORS.white,
            border: `2px solid ${COLORS.border}`,
            boxShadow: '0 12px 30px rgba(17,24,39,0.08)',
            transform: `translateY(${interpolate(handleIn, [0, 1], [30, 0])}px) scale(${interpolate(handleIn, [0, 1], [0.88, 1])})`,
            opacity: interpolate(handleIn, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <span style={{ width: 10, height: 10, borderRadius: 999, backgroundColor: COLORS.coral }} />
          <span style={{ fontFamily: FONTS.mono, fontSize: 23, fontWeight: 700, letterSpacing: '0.02em', color: COLORS.ink }}>
            Instagram · {INSTAGRAM_HANDLE}
          </span>
        </div>

        <MaskedLine
          delay={92}
          style={{
            fontFamily: FONTS.sans,
            fontSize: 27,
            fontWeight: 700,
            letterSpacing: '-0.02em',
            color: COLORS.emeraldDeep,
            textAlign: 'center',
          }}
        >
          Free · Local-first · No login
        </MaskedLine>

        <div
          style={{
            marginTop: 6,
            padding: '15px 22px',
            borderRadius: 20,
            backgroundColor: COLORS.redSoft,
            border: '2px solid rgba(220,38,38,0.28)',
            fontFamily: FONTS.sans,
            fontSize: 17.5,
            fontWeight: 700,
            lineHeight: 1.3,
            color: '#7F1D1D',
            textAlign: 'center',
            maxWidth: 800,
          }}
        >
          Educational visit-prep tool only. Not medical advice or diagnosis. In an emergency, call 911.
        </div>
      </AbsoluteFill>
    </IvoryStage>
  )
}
