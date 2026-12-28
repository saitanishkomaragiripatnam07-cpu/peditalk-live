import React from 'react'
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { APPLE_SPRING, COLORS, FONTS } from '../../theme'
import { AmbientBackdrop } from '../../components/MotionKit'

/** Intro scene length in frames (3.0s @ 60fps) prepended before the existing beats. */
export const V2_PROMO_INTRO_FRAMES = 180

export const V2_PROMO_SPEC = {
  width: 1080,
  height: 1920,
  fps: 60,
  durationInFrames: 4200 + V2_PROMO_INTRO_FRAMES,
  seconds: 73,
} as const

export const V2_PROMO_BEATS = [
  { id: 'intro', from: 0, to: 180, seconds: '0-3s', label: 'Intro: PediTalk V2 is here!' },
  { id: 'hook', from: 180, to: 660, seconds: '3-11s', label: 'Hook + PediTalk opener' },
  { id: 'pass', from: 660, to: 1500, seconds: '11-25s', label: 'Checkup Pass, multi-child autofill, custom symptoms & allergies' },
  { id: 'exam', from: 1500, to: 2340, seconds: '25-39s', label: 'EN/ES exam split, urgency banner, 1-page QR printout' },
  { id: 'v2', from: 2340, to: 3180, seconds: '39-53s', label: 'Expiring SBAR handoff, Photo Visit Vault, Co-Parent Diff' },
  { id: 'founder', from: 3180, to: 3900, seconds: '53-65s', label: 'Founder beat + free, local-first, no login' },
  { id: 'end', from: 3900, to: 4380, seconds: '65-73s', label: 'End card, handle, disclaimer' },
] as const

/** Change this if the Instagram handle changes. */
export const INSTAGRAM_HANDLE = '@mypeditalk'

/**
 * Optional real UI captures. Drop PNG/JPG files into public/captures/ and set
 * each path here (for example 'captures/checkup-pass.png'). When a path is
 * empty, the reel renders the rebuilt UI panel for that beat.
 */
export type CaptureKey = 'checkupPass' | 'examSplit' | 'qrPrintout' | 'handoff' | 'wallet' | 'photoVault' | 'coParentDiff'

export const CAPTURES: Record<CaptureKey, string> = {
  checkupPass: '',
  examSplit: '',
  qrPrintout: '',
  handoff: '',
  wallet: '',
  photoVault: '',
  coParentDiff: '',
}

export const card: React.CSSProperties = {
  backgroundColor: COLORS.white,
  border: `2px solid ${COLORS.border}`,
  borderRadius: 34,
  boxShadow: '0 26px 64px rgba(17,24,39,0.10)',
  boxSizing: 'border-box',
}

/** Renders a real UI capture when one is configured, otherwise the rebuilt UI. */
export const PanelMedia: React.FC<{ src: string; fallback: React.ReactNode; radius?: number }> = ({
  src,
  fallback,
  radius = 0,
}) => {
  if (!src) return <>{fallback}</>
  return (
    <Img
      src={staticFile(src)}
      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', borderRadius: radius }}
    />
  )
}

export const IvoryStage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: COLORS.ivory, overflow: 'hidden' }}>
    <AmbientBackdrop />
    {children}
  </AbsoluteFill>
)

/** Glass caption strip that pops again every time the text changes. */
export const SwapCaption: React.FC<{ text: string; at?: number; top?: number }> = ({ text, at = 0, top = 1486 }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const pop = spring({ frame: frame - at, fps, config: APPLE_SPRING })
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
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '18px 30px',
          borderRadius: 28,
          backgroundColor: 'rgba(255,255,255,0.88)',
          border: `1.5px solid ${COLORS.border}`,
          boxShadow: '0 18px 40px rgba(17,24,39,0.10)',
        }}
      >
        <span style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: COLORS.emerald, flexShrink: 0 }} />
        <span
          style={{
            fontFamily: FONTS.sans,
            fontSize: 27,
            fontWeight: 700,
            color: COLORS.ink,
            letterSpacing: '-0.015em',
            textAlign: 'center',
          }}
        >
          {text}
        </span>
      </div>
    </div>
  )
}
