import React from 'react'
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { APPLE_SPRING, COLORS, FONTS, SAFE } from '../theme'
import { AmbientBackdrop, EcgWaveform, MaskedLine, SpecularSweep } from '../components/MotionKit'
import { BrandWordmark } from '../components/BrandLogo'

/**
 * ACT 5 — Outro & CTA (53–60s, 420 frames @ 60fps)
 * Smooth zoom-out → animated PediTalk Logo + ECG draw → Tagline → peditalk.vercel.app CTA with Apple light sweep.
 */
export const Act5Outro: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const zoomOut = spring({ frame, fps, config: APPLE_SPRING })
  const stageScale = interpolate(zoomOut, [0, 1], [1.14, 1])

  const ctaEnter = spring({ frame: frame - 78, fps, config: APPLE_SPRING })
  const subtlePulse = 1 + Math.sin(Math.max(0, frame - 150) / 28) * 0.015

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
          gap: 44,
          transform: `scale(${stageScale})`,
        }}
      >
        {/* Subtle ECG horizon accent */}
        <div style={{ opacity: 0.7 }}>
          <EcgWaveform startFrame={10} duration={95} color={COLORS.emerald} width={760} height={80} strokeWidth={5} />
        </div>

        {/* Hero Brand Lockup with animated SVG heartbeat */}
        <BrandWordmark size={112} logoSize={128} animateAt={8} />

        {/* Signature Tagline */}
        <MaskedLine
          delay={34}
          style={{
            fontFamily: FONTS.sans,
            fontSize: 46,
            fontWeight: 700,
            letterSpacing: '-0.03em',
            color: COLORS.ink,
            textAlign: 'center',
            lineHeight: 1.18,
            maxWidth: 820,
          }}
        >
          Walk into your next checkup <span style={{ color: COLORS.emerald }}>ready.</span>
        </MaskedLine>

        {/* Primary Apple-keynote CTA Pill with Specular Light Sweep */}
        <div
          style={{
            position: 'relative',
            padding: '30px 58px',
            borderRadius: 999,
            backgroundColor: COLORS.ink,
            color: COLORS.ivory,
            boxShadow: '0 28px 64px rgba(17,24,39,0.28)',
            transform: `translateY(${interpolate(ctaEnter, [0, 1], [50, 0])}px) scale(${interpolate(ctaEnter, [0, 1], [0.88, 1]) * subtlePulse})`,
            opacity: interpolate(ctaEnter, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 40,
              fontWeight: 700,
              letterSpacing: '-0.01em',
            }}
          >
            peditalk.vercel.app
          </span>
          <SpecularSweep startFrame={130} duration={72} borderRadius={999} intensity={0.45} />
          <SpecularSweep startFrame={255} duration={72} borderRadius={999} intensity={0.38} />
        </div>

        {/* Sub-CTA Pill */}
        <MaskedLine
          delay={108}
          style={{
            fontFamily: FONTS.sans,
            fontSize: 30,
            fontWeight: 600,
            color: COLORS.muted,
            textAlign: 'center',
          }}
        >
          Link in bio · Free on any browser · No signup needed
        </MaskedLine>

        {/* Tiny Educational Disclaimer */}
        <div
          style={{
            marginTop: 12,
            fontFamily: FONTS.mono,
            fontSize: 17,
            color: COLORS.muted,
            opacity: 0.72,
            textAlign: 'center',
            letterSpacing: '0.06em',
          }}
        >
          EDUCATIONAL &amp; VISIT PREP TOOL ONLY · IN AN EMERGENCY CALL 911
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
