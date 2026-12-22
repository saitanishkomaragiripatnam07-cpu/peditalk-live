import React from 'react'
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { APPLE_SPRING, COLORS, FONTS } from '../theme'

/**
 * Exact PediTalk LogoMark from components/peditalk/logo.tsx
 * with animated ECG heartbeat stroke draw + coral dot pop.
 */
export const BrandLogoMark: React.FC<{
  size?: number
  animateAt?: number
}> = ({ size = 140, animateAt }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const ecgProgress =
    animateAt !== undefined
      ? interpolate(frame, [animateAt, animateAt + 42], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1

  const dotScale =
    animateAt !== undefined
      ? spring({
          frame: frame - (animateAt + 28),
          fps,
          config: { mass: 0.7, stiffness: 280, damping: 14 },
        })
      : 1

  const dashLen = 340

  return (
    <svg width={size} height={size} viewBox="0 0 512 512" fill="none">
      <rect width="512" height="512" rx="120" fill={COLORS.emerald} />
      <rect
        x="16"
        y="16"
        width="480"
        height="480"
        rx="106"
        stroke={COLORS.emeraldLight}
        strokeOpacity="0.4"
        strokeWidth="5"
      />
      <path
        d="M136 168C136 141.49 157.49 120 184 120H328C354.51 120 376 141.49 376 168V280C376 306.51 354.51 328 328 328H236L176 384V328H184C157.49 328 136 306.51 136 280V168Z"
        fill={COLORS.ivory}
      />
      <path
        d="M178 228H214L234 184L266 268L288 214H334"
        stroke={COLORS.emerald}
        strokeWidth="19"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dashLen}
        strokeDashoffset={dashLen * (1 - ecgProgress)}
      />
      <circle
        cx="348"
        cy="156"
        r="20"
        fill={COLORS.coral}
        style={{
          transformOrigin: '348px 156px',
          transform: `scale(${dotScale})`,
        }}
      />
    </svg>
  )
}

export const BrandWordmark: React.FC<{
  size?: number
  dark?: boolean
  logoSize?: number
  animateAt?: number
}> = ({ size = 86, dark = false, logoSize = 96, animateAt }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const pop =
    animateAt !== undefined
      ? spring({ frame: frame - animateAt, fps, config: APPLE_SPRING })
      : 1

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.28,
        transform: `scale(${interpolate(pop, [0, 1], [0.85, 1])})`,
      }}
    >
      <BrandLogoMark size={logoSize} animateAt={animateAt} />
      <span
        style={{
          fontFamily: FONTS.sans,
          fontSize: size,
          fontWeight: 800,
          letterSpacing: '-0.04em',
          color: dark ? COLORS.ivory : COLORS.ink,
          lineHeight: 1,
        }}
      >
        Pedi<span style={{ color: dark ? COLORS.emeraldLight : COLORS.emerald }}>Talk</span>
      </span>
    </div>
  )
}
