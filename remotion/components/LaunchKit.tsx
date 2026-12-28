import React from 'react'
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion'
import { APPLE_SPRING, COLORS, FONTS } from '../theme'
import { AmbientBackdrop, MaskedLine, PillEyebrow, SpecularSweep } from './MotionKit'
import { BrandLogoMark } from './BrandLogo'

/** Brand dark beige used on logo screens and cover art */
export const BEIGE = '#E5DCCB'

export type SfxName = 'click' | 'pop' | 'whoosh'
export type SfxEvent = { at: number; sound: SfxName; volume?: number }

/** Plays the synthesized UI sounds at exact frames. */
export const SfxTrack: React.FC<{ events: SfxEvent[] }> = ({ events }) => {
  return (
    <>
      {events.map((event, index) => (
        <Sequence key={`${event.sound}-${event.at}-${index}`} from={event.at} durationInFrames={60} layout="none">
          <Audio
            src={staticFile(`sounds/${event.sound}.wav`)}
            volume={event.volume ?? (event.sound === 'whoosh' ? 0.72 : 0.95)}
          />
        </Sequence>
      ))}
    </>
  )
}

type CursorKey = { at: number; x: number; y: number }

/**
 * Pointer cursor that glides between waypoints with eased motion, presses on
 * tap frames, and emits a touch ripple. Coordinates are panel-local pixels.
 */
export const AnimatedCursor: React.FC<{
  path: CursorKey[]
  taps?: { at: number; x?: number; y?: number }[]
  visibleFrom?: number
  hideAt?: number
  color?: string
}> = ({ path, taps = [], visibleFrom = 0, hideAt, color = COLORS.emerald }) => {
  const frame = useCurrentFrame()

  const posAt = (f: number): { x: number; y: number } => {
    if (path.length === 0) return { x: 0, y: 0 }
    if (f <= path[0].at) return { x: path[0].x, y: path[0].y }
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i]
      const b = path[i + 1]
      if (f >= a.at && f <= b.at) {
        const p = interpolate(f, [a.at, b.at], [0, 1], { easing: Easing.inOut(Easing.cubic) })
        return { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p }
      }
    }
    const last = path[path.length - 1]
    return { x: last.x, y: last.y }
  }

  if (frame < visibleFrom || (hideAt !== undefined && frame > hideAt)) return null

  const { x, y } = posAt(frame)
  const press = taps.reduce((max, tap) => {
    const d = Math.abs(frame - tap.at)
    return Math.max(max, 1 - Math.min(1, d / 7))
  }, 0)
  const appear = interpolate(frame, [visibleFrom, visibleFrom + 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 70 }}>
      {taps.map((tap, index) => {
        const dt = frame - tap.at
        if (dt < 0 || dt > 40) return null
        const p = interpolate(dt, [0, 40], [0, 1], { extrapolateRight: 'clamp' })
        const tx = tap.x ?? posAt(tap.at).x
        const ty = tap.y ?? posAt(tap.at).y
        return (
          <div
            key={index}
            style={{
              position: 'absolute',
              left: tx,
              top: ty,
              width: 100,
              height: 100,
              borderRadius: 999,
              border: `5px solid ${color}`,
              backgroundColor: `${color}1f`,
              transform: `translate(-50%, -50%) scale(${interpolate(p, [0, 1], [0.25, 1.6])})`,
              opacity: interpolate(p, [0, 0.2, 1], [0, 0.85, 0]),
            }}
          />
        )
      })}
      <div
        style={{
          position: 'absolute',
          left: x - 10,
          top: y - 6,
          width: 58,
          height: 62,
          opacity: appear,
          transform: `scale(${1 - press * 0.18})`,
          transformOrigin: '12px 8px',
          filter: 'drop-shadow(0 12px 16px rgba(17,24,39,0.34))',
        }}
      >
        <svg width="58" height="62" viewBox="0 0 56 60" fill="none">
          <path
            d="M8 4L46 28L28 31L36 52L27 55L19 34L8 42V4Z"
            fill={COLORS.white}
            stroke={COLORS.ink}
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </svg>
        {press > 0.2 ? (
          <div
            style={{
              position: 'absolute',
              left: 1,
              top: -1,
              width: 34,
              height: 34,
              borderRadius: 999,
              backgroundColor: `${color}55`,
              transform: `scale(${press})`,
            }}
          />
        ) : null}
      </div>
    </div>
  )
}

/** Kinetic two-line hook header used by every highlight. */
export const HookHeader: React.FC<{
  eyebrow: string
  lines: React.ReactNode[]
  accent?: string
}> = ({ eyebrow, lines, accent = COLORS.emerald }) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 132,
        left: 70,
        right: 70,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 14,
        zIndex: 20,
      }}
    >
      <PillEyebrow text={eyebrow} delay={2} accent={accent} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
        {lines.map((line, index) => (
          <MaskedLine
            key={index}
            delay={10 + index * 9}
            distance={125}
            containerStyle={{ textAlign: 'center' }}
            style={{
              fontFamily: FONTS.sans,
              fontSize: lines.length > 1 ? 88 : 96,
              fontWeight: 800,
              letterSpacing: '-0.045em',
              color: COLORS.ink,
              lineHeight: 0.98,
            }}
          >
            {line}
          </MaskedLine>
        ))}
      </div>
    </div>
  )
}

/** Fixed-position glass caption strip with keyed spring swap. */
export const CaptionStrip: React.FC<{
  text: string
  icon?: React.ReactNode
  top?: number
}> = ({ text, icon, top = 1486 }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const pop = spring({ frame, fps, config: APPLE_SPRING, delay: 18 })

  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 80,
        right: 80,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 25,
        opacity: interpolate(pop, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
        transform: `translateY(${interpolate(pop, [0, 1], [24, 0])}px)`,
      }}
    >
      <div
        key={text}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '18px 30px',
          borderRadius: 28,
          backgroundColor: 'rgba(255,255,255,0.86)',
          border: `1.5px solid ${COLORS.border}`,
          boxShadow: '0 18px 40px rgba(17,24,39,0.10)',
          backdropFilter: 'blur(18px)',
        }}
      >
        {icon ?? <span style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: COLORS.emerald }} />}
        <span
          style={{
            fontFamily: FONTS.sans,
            fontSize: 27,
            fontWeight: 700,
            color: COLORS.ink,
            letterSpacing: '-0.015em',
          }}
        >
          {text}
        </span>
      </div>
    </div>
  )
}

/** Small footer URL line. */
export const SiteFooter: React.FC<{ dark?: boolean }> = ({ dark = false }) => (
  <div
    style={{
      position: 'absolute',
      bottom: 118,
      left: 0,
      right: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      zIndex: 25,
      opacity: 0.85,
    }}
  >
    <BrandLogoMark size={30} />
    <span
      style={{
        fontFamily: FONTS.mono,
        fontSize: 21,
        fontWeight: 700,
        letterSpacing: '0.04em',
        color: dark ? COLORS.ivory : COLORS.muted,
      }}
    >
      mypeditalk.com
    </span>
  </div>
)

/**
 * Dark beige brand end card used at the end of every highlight:
 * animated ECG logo + wordmark + URL pill with specular sweep.
 */
export const BrandEndCard: React.FC<{
  at: number
  tag: string
  title?: string
}> = ({ at, tag, title = 'Walk in ready.' }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  if (frame < at) return null

  const enter = spring({
    frame: frame - at,
    fps,
    config: { mass: 0.9, stiffness: 170, damping: 24 },
  })
  const y = interpolate(enter, [0, 1], [100, 0])
  const ringP = interpolate(frame, [at + 10, at + 90], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  const urlIn = spring({ frame: frame - (at + 40), fps, config: APPLE_SPRING })
  const wordIn = spring({ frame: frame - (at + 28), fps, config: APPLE_SPRING })
  const rounded = y > 0.4 ? 70 : 0

  return (
    <AbsoluteFill style={{ zIndex: 80 }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: BEIGE,
          transform: `translateY(${y}%)`,
          borderTopLeftRadius: rounded,
          borderTopRightRadius: rounded,
          overflow: 'hidden',
        }}
      >
        {/* Minimal dot grid + ambient beige glows */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(rgba(17,24,39,0.075) 1.7px, transparent 1.7px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: -220,
            right: -200,
            width: 760,
            height: 760,
            borderRadius: 999,
            background: 'radial-gradient(circle, rgba(5,150,105,0.20) 0%, rgba(5,150,105,0) 68%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: -260,
            left: -200,
            width: 820,
            height: 820,
            borderRadius: 999,
            background: 'radial-gradient(circle, rgba(250,248,245,0.85) 0%, rgba(250,248,245,0) 70%)',
          }}
        />

        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 34,
            paddingBottom: 60,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 26px',
              borderRadius: 999,
              backgroundColor: 'rgba(250,248,245,0.72)',
              border: '1.5px solid rgba(17,24,39,0.10)',
              fontFamily: FONTS.mono,
              fontSize: 21,
              fontWeight: 700,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: COLORS.ink,
            }}
          >
            <span style={{ width: 10, height: 10, borderRadius: 999, backgroundColor: COLORS.emerald }} />
            {tag}
          </div>

          <div style={{ position: 'relative', width: 300, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div
              style={{
                position: 'absolute',
                width: 240,
                height: 240,
                borderRadius: 76,
                border: `3px solid ${COLORS.emerald}`,
                transform: `scale(${1 + ringP * 0.55})`,
                opacity: (1 - ringP) * 0.5,
              }}
            />
            <div
              style={{
                position: 'absolute',
                width: 240,
                height: 240,
                borderRadius: 76,
                border: `2px solid ${COLORS.ink}`,
                transform: `scale(${1 + ringP * 0.95})`,
                opacity: (1 - ringP) * 0.18,
              }}
            />
            <div
              style={{
                position: 'relative',
                borderRadius: 62,
                overflow: 'hidden',
                boxShadow: '0 34px 70px rgba(17,24,39,0.22)',
              }}
            >
              <BrandLogoMark size={220} animateAt={at + 16} />
              <SpecularSweep startFrame={at + 48} duration={64} borderRadius={62} intensity={0.4} />
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 16,
              transform: `translateY(${interpolate(wordIn, [0, 1], [36, 0])}px)`,
              opacity: interpolate(wordIn, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
            }}
          >
            <span
              style={{
                fontFamily: FONTS.sans,
                fontSize: 88,
                fontWeight: 800,
                letterSpacing: '-0.05em',
                color: COLORS.ink,
                lineHeight: 1,
              }}
            >
              Pedi<span style={{ color: COLORS.emerald }}>Talk</span>
            </span>
          </div>

          <div
            style={{
              fontFamily: FONTS.sans,
              fontSize: 31,
              fontWeight: 600,
              color: COLORS.ink,
              opacity: 0.72,
              transform: `translateY(${interpolate(wordIn, [0, 1], [24, 0])}px)`,
            }}
          >
            {title}
          </div>

          <div
            style={{
              position: 'relative',
              marginTop: 12,
              padding: '26px 52px',
              borderRadius: 999,
              backgroundColor: COLORS.ink,
              color: COLORS.ivory,
              boxShadow: '0 26px 56px rgba(17,24,39,0.26)',
              transform: `translateY(${interpolate(urlIn, [0, 1], [40, 0])}px) scale(${interpolate(urlIn, [0, 1], [0.86, 1])})`,
              opacity: interpolate(urlIn, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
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
              mypeditalk.com
            </span>
            <SpecularSweep startFrame={at + 62} duration={64} borderRadius={999} intensity={0.42} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  )
}

/** Shared cream backdrop + safe frame for highlight videos. */
export const HighlightStage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: COLORS.ivory, overflow: 'hidden' }}>
    <AmbientBackdrop />
    {children}
  </AbsoluteFill>
)
