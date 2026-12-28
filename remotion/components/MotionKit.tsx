import React from 'react'
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { APPLE_SPRING, COLORS, FONTS } from '../theme'

/**
 * Apple-keynote masked vertical slide-up typography reveal.
 * Zero cheesy fade-ins — text rises cleanly out of a hard clip mask.
 */
export const MaskedLine: React.FC<{
  children: React.ReactNode
  delay?: number
  style?: React.CSSProperties
  containerStyle?: React.CSSProperties
  distance?: number
  exitAt?: number
}> = ({ children, delay = 0, style, containerStyle, distance = 115, exitAt }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const enter = spring({
    frame: frame - delay,
    fps,
    config: APPLE_SPRING,
  })

  const exit =
    exitAt !== undefined
      ? spring({
          frame: frame - exitAt,
          fps,
          config: { mass: 0.9, stiffness: 220, damping: 24 },
        })
      : 0

  const y = interpolate(enter, [0, 1], [distance, 0]) - interpolate(exit, [0, 1], [0, distance])

  return (
    <div style={{ overflow: 'hidden', lineHeight: 1.08, ...containerStyle }}>
      <div
        style={{
          transform: `translateY(${y}%)`,
          willChange: 'transform',
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  )
}

/** Crisp mono pill eyebrow matching PediTalk's SectionHeading */
export const PillEyebrow: React.FC<{
  text: string
  delay?: number
  dark?: boolean
  accent?: string
}> = ({ text, delay = 0, dark = false, accent = COLORS.coral }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const p = spring({ frame: frame - delay, fps, config: APPLE_SPRING })
  const y = interpolate(p, [0, 1], [28, 0])
  const scale = interpolate(p, [0, 1], [0.88, 1])

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 26px',
        borderRadius: 999,
        backgroundColor: dark ? 'rgba(255,255,255,0.1)' : COLORS.white,
        border: dark ? '1.5px solid rgba(255,255,255,0.18)' : `1.5px solid ${COLORS.border}`,
        backdropFilter: 'blur(16px)',
        boxShadow: dark ? 'none' : '0 8px 24px rgba(17,24,39,0.06)',
        transform: `translateY(${y}px) scale(${scale})`,
        opacity: interpolate(p, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
      }}
    >
      <span
        style={{
          width: 10,
          height: 10,
          borderRadius: 999,
          backgroundColor: accent,
        }}
      />
      <span
        style={{
          fontFamily: FONTS.mono,
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: dark ? COLORS.ivory : accent,
        }}
      >
        {text}
      </span>
    </div>
  )
}

/** Floating glassmorphic Apple-style callout badge */
export const GlassBadge: React.FC<{
  children: React.ReactNode
  delay?: number
  exitAt?: number
  style?: React.CSSProperties
  floatOffset?: number
  dark?: boolean
}> = ({ children, delay = 0, exitAt, style, floatOffset = 0, dark = false }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const enter = spring({ frame: frame - delay, fps, config: APPLE_SPRING })
  const exit =
    exitAt !== undefined
      ? spring({ frame: frame - exitAt, fps, config: APPLE_SPRING })
      : 0

  const progress = Math.max(0, enter - exit)
  const scale = interpolate(progress, [0, 1], [0.82, 1])
  const translateY = interpolate(progress, [0, 1], [38, 0]) + Math.sin((frame + floatOffset) / 36) * 5

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '18px 26px',
        borderRadius: 28,
        backgroundColor: dark ? 'rgba(17,24,39,0.82)' : 'rgba(255,255,255,0.88)',
        border: dark ? '1.5px solid rgba(255,255,255,0.16)' : '1.5px solid rgba(255,255,255,0.9)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        boxShadow: dark
          ? '0 24px 60px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.15)'
          : '0 20px 48px rgba(17,24,39,0.14), 0 2px 8px rgba(17,24,39,0.06), inset 0 1px 0 rgba(255,255,255,1)',
        transform: `translateY(${translateY}px) scale(${scale})`,
        opacity: interpolate(progress, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
        ...style,
      }}
    >
      {children}
    </div>
  )
}

/** Apple-keynote diagonal specular light sweep across cards, CTAs, or glass */
export const SpecularSweep: React.FC<{
  startFrame: number
  duration?: number
  borderRadius?: number
  intensity?: number
}> = ({ startFrame, duration = 68, borderRadius = 32, intensity = 0.42 }) => {
  const frame = useCurrentFrame()
  const p = interpolate(frame, [startFrame, startFrame + duration], [-0.45, 1.45], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })

  if (frame < startFrame || frame > startFrame + duration) return null

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '-30%',
          bottom: '-30%',
          left: `${p * 100}%`,
          width: '34%',
          transform: 'rotate(22deg)',
          background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,${intensity}) 50%, rgba(255,255,255,0) 100%)`,
        }}
      />
    </div>
  )
}

/** Animated concentric touch ripple simulating a real thumb tap on screen */
export const TapRipple: React.FC<{
  at: number
  x: number | string
  y: number | string
  color?: string
  size?: number
}> = ({ at, x, y, color = COLORS.emerald, size = 90 }) => {
  const frame = useCurrentFrame()
  const dt = frame - at
  if (dt < 0 || dt > 42) return null

  const p = interpolate(dt, [0, 42], [0, 1], { extrapolateRight: 'clamp' })
  const scale = interpolate(p, [0, 1], [0.25, 1.65])
  const opacity = interpolate(p, [0, 0.2, 1], [0, 0.75, 0])

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: 999,
        transform: `translate(-50%, -50%) scale(${scale})`,
        border: `4px solid ${color}`,
        backgroundColor: `${color}22`,
        opacity,
        pointerEvents: 'none',
        zIndex: 40,
      }}
    />
  )
}

/** Editorial radial dot-grid + subtle warm emerald/coral ambient orbs */
export const AmbientBackdrop: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  const frame = useCurrentFrame()
  const driftX = Math.sin(frame / 140) * 36
  const driftY = Math.cos(frame / 160) * 28

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: dark ? COLORS.ink : COLORS.ivory,
        overflow: 'hidden',
      }}
    >
      {/* Subtle signature PediTalk dot grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: dark
            ? 'radial-gradient(rgba(250,248,245,0.08) 1.6px, transparent 1.6px)'
            : 'radial-gradient(rgba(17,24,39,0.065) 1.6px, transparent 1.6px)',
          backgroundSize: '38px 38px',
        }}
      />
      {/* Top emerald ambient glow */}
      <div
        style={{
          position: 'absolute',
          top: -180 + driftY,
          right: -180 + driftX,
          width: 780,
          height: 780,
          borderRadius: 999,
          background: dark
            ? 'radial-gradient(circle, rgba(5,150,105,0.34) 0%, rgba(5,150,105,0) 68%)'
            : 'radial-gradient(circle, rgba(5,150,105,0.16) 0%, rgba(5,150,105,0) 68%)',
        }}
      />
      {/* Bottom coral ambient glow */}
      <div
        style={{
          position: 'absolute',
          bottom: -220 - driftY,
          left: -180 - driftX,
          width: 820,
          height: 820,
          borderRadius: 999,
          background: dark
            ? 'radial-gradient(circle, rgba(249,115,22,0.22) 0%, rgba(249,115,22,0) 68%)'
            : 'radial-gradient(circle, rgba(249,115,22,0.13) 0%, rgba(249,115,22,0) 68%)',
        }}
      />
    </div>
  )
}

/** Smooth animated ECG pulse line echoing Hero's EcgLine */
export const EcgWaveform: React.FC<{
  startFrame?: number
  duration?: number
  color?: string
  width?: number
  height?: number
  strokeWidth?: number
}> = ({
  startFrame = 0,
  duration = 90,
  color = COLORS.emeraldLight,
  width = 860,
  height = 110,
  strokeWidth = 6,
}) => {
  const frame = useCurrentFrame()
  const pathLength = 1500
  const progress = interpolate(frame, [startFrame, startFrame + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })

  return (
    <svg width={width} height={height} viewBox="0 0 1000 120" fill="none">
      <path d="M0 60H1000" stroke={color} strokeOpacity="0.18" strokeWidth="3" />
      <path
        d="M0 60H210L240 60L262 20L292 102L320 34L344 60H600L628 60L652 16L684 106L712 32L734 60H1000"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={pathLength}
        strokeDashoffset={pathLength * (1 - progress)}
      />
    </svg>
  )
}

/** Crisp SVG Check icon so Remotion has zero external font-icon delay */
export const CheckIcon: React.FC<{ size?: number; color?: string; strokeWidth?: number }> = ({
  size = 24,
  color = COLORS.white,
  strokeWidth = 3,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M5 12.5L10 17.5L19 7"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

/** Clean QR Code visual rendered directly as deterministic crisp SVG blocks */
export const CrispQrSvg: React.FC<{ size?: number; color?: string; bg?: string }> = ({
  size = 96,
  color = COLORS.ink,
  bg = COLORS.ivory,
}) => {
  const modules = 13
  const cell = size / modules
  const pattern = [
    '1111101011111',
    '1000100110001',
    '1010101010101',
    '1000101110001',
    '1111101011111',
    '0000000100000',
    '1101111010110',
    '0100010101001',
    '1111101011010',
    '1000100100111',
    '1010101110001',
    '1000101001101',
    '1111100110111',
  ]

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <rect width={size} height={size} rx={8} fill={bg} />
      {pattern.map((row, ry) =>
        row.split('').map((bit, rx) =>
          bit === '1' ? (
            <rect
              key={`${rx}-${ry}`}
              x={rx * cell + 0.6}
              y={ry * cell + 0.6}
              width={cell - 1.2}
              height={cell - 1.2}
              rx={1.2}
              fill={color}
            />
          ) : null,
        ),
      )}
    </svg>
  )
}
