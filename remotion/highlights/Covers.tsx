import React from 'react'
import { AbsoluteFill } from 'remotion'
import { ClipboardList, HeartPulse, Lightbulb, Stethoscope, Timer } from 'lucide-react'
import { COLORS, FONTS } from '../theme'
import { BEIGE } from '../components/LaunchKit'
import { BrandLogoMark } from '../components/BrandLogo'

/**
 * Minimalist Highlight cover art:
 * dark beige (#E5DCCB) canvas, centered emerald icon tile with slate accents.
 */
const CoverFrame: React.FC<{
  index: string
  label: string
  children: React.ReactNode
}> = ({ index, label, children }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: BEIGE, overflow: 'hidden' }}>
      {/* Subtle dot grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(rgba(17,24,39,0.075) 1.8px, transparent 1.8px)',
          backgroundSize: '42px 42px',
        }}
      />
      {/* Soft ambient glows */}
      <div
        style={{
          position: 'absolute',
          top: -260,
          right: -240,
          width: 860,
          height: 860,
          borderRadius: 999,
          background: 'radial-gradient(circle, rgba(5,150,105,0.20) 0%, rgba(5,150,105,0) 68%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: -280,
          left: -220,
          width: 900,
          height: 900,
          borderRadius: 999,
          background: 'radial-gradient(circle, rgba(250,248,245,0.9) 0%, rgba(250,248,245,0) 70%)',
        }}
      />

      {/* Thin slate frame */}
      <div
        style={{
          position: 'absolute',
          inset: 56,
          borderRadius: 64,
          border: '2px solid rgba(17,24,39,0.12)',
        }}
      />

      {/* Centered icon tile */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingBottom: 60,
        }}
      >
        <div style={{ position: 'relative' }}>
          {/* Slate offset plate */}
          <div
            style={{
              position: 'absolute',
              top: 24,
              left: 24,
              width: 430,
              height: 430,
              borderRadius: 118,
              backgroundColor: COLORS.ink,
              opacity: 0.92,
            }}
          />
          <div
            style={{
              position: 'relative',
              width: 430,
              height: 430,
              borderRadius: 118,
              backgroundColor: COLORS.emerald,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 40px 90px rgba(17,24,39,0.24)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 18,
                borderRadius: 102,
                border: '2.5px solid rgba(52,211,153,0.45)',
              }}
            />
            <div style={{ color: COLORS.ivory }}>{children}</div>

            {/* Slate index chip */}
            <div
              style={{
                position: 'absolute',
                right: -22,
                bottom: -22,
                width: 92,
                height: 92,
                borderRadius: 999,
                backgroundColor: COLORS.ink,
                border: `6px solid ${BEIGE}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONTS.mono,
                fontSize: 30,
                fontWeight: 800,
                color: COLORS.ivory,
              }}
            >
              {index}
            </div>
          </div>
        </div>
      </div>

      {/* Label + wordmark */}
      <div
        style={{
          position: 'absolute',
          bottom: 190,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 22,
        }}
      >
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: 25,
            fontWeight: 800,
            letterSpacing: '0.26em',
            textTransform: 'uppercase',
            color: 'rgba(17,24,39,0.62)',
          }}
        >
          {label}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <BrandLogoMark size={46} />
          <span style={{ fontFamily: FONTS.sans, fontSize: 42, fontWeight: 800, letterSpacing: '-0.04em', color: COLORS.ink }}>
            Pedi<span style={{ color: COLORS.emerald }}>Talk</span>
          </span>
        </div>
      </div>
    </AbsoluteFill>
  )
}

export const CoverPass: React.FC = () => (
  <CoverFrame index="01" label="Checkup Pass">
    <ClipboardList size={210} color={COLORS.ivory} strokeWidth={1.7} />
  </CoverFrame>
)

export const CoverBody: React.FC = () => (
  <CoverFrame index="02" label="Body Guide">
    <Stethoscope size={210} color={COLORS.ivory} strokeWidth={1.7} />
  </CoverFrame>
)

export const CoverVitals: React.FC = () => (
  <CoverFrame index="03" label="Vitals Analyzer">
    <HeartPulse size={210} color={COLORS.ivory} strokeWidth={1.7} />
  </CoverFrame>
)

export const CoverQuiz: React.FC = () => (
  <CoverFrame index="04" label="Case Quiz">
    <Lightbulb size={210} color={COLORS.ivory} strokeWidth={1.7} />
  </CoverFrame>
)

export const CoverPlaybook: React.FC = () => (
  <CoverFrame index="05" label="Visit Playbook">
    <Timer size={210} color={COLORS.ivory} strokeWidth={1.7} />
  </CoverFrame>
)
