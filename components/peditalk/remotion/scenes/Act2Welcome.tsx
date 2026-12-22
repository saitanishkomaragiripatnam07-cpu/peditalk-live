import React from 'react'
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { APPLE_SPRING, COLORS, FONTS, SAFE } from '../theme'
import { AmbientBackdrop, CrispQrSvg, GlassBadge, MaskedLine, PillEyebrow } from '../components/MotionKit'
import { BrandLogoMark } from '../components/BrandLogo'
import { IPhoneMockup } from '../components/IPhoneMockup'

/**
 * ACT 2 — Welcome & Core Purpose (5–13s, 480 frames @ 60fps)
 * Crisp masked "Welcome to PediTalk" headline + 3D tilt-up iPhone showing live mobile Hero UI.
 */
export const Act2Welcome: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const phoneEnter = spring({ frame: frame - 35, fps, config: APPLE_SPRING })
  const rotateX = interpolate(phoneEnter, [0, 1], [38, 8]) + Math.sin(frame / 55) * 1.4
  const rotateY = interpolate(phoneEnter, [0, 1], [-18, -5]) + Math.cos(frame / 70) * 1.8
  const phoneY = interpolate(phoneEnter, [0, 1], [260, 0])
  const phoneScale = interpolate(phoneEnter, [0, 1], [0.82, 0.94])

  // Gentle live heart rate tick inside floating badge
  const bpm = 78 + Math.round((Math.sin(frame / 18) + 1) * 3.5)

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
        }}
      >
        {/* Top headline block inside Instagram safe zone */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 18 }}>
          <PillEyebrow text="Pediatric visit prep" delay={4} accent={COLORS.emerald} />

          <MaskedLine
            delay={12}
            style={{
              fontFamily: FONTS.sans,
              fontSize: 84,
              fontWeight: 800,
              letterSpacing: '-0.045em',
              color: COLORS.ink,
              lineHeight: 1.02,
            }}
          >
            Welcome to <span style={{ color: COLORS.emerald }}>PediTalk</span>
          </MaskedLine>

          <MaskedLine
            delay={24}
            style={{
              fontFamily: FONTS.sans,
              fontSize: 33,
              fontWeight: 500,
              color: COLORS.muted,
              letterSpacing: '-0.015em',
              lineHeight: 1.28,
              maxWidth: 820,
            }}
          >
            Prepare clearly. Communicate calmly. Walk into every checkup ready.
          </MaskedLine>
        </div>

        {/* Center 3D iPhone Hero Showcase */}
        <div style={{ position: 'relative', marginTop: 42, display: 'flex', justifyContent: 'center' }}>
          <IPhoneMockup
            width={450}
            height={780}
            rotateX={rotateX}
            rotateY={rotateY}
            scale={phoneScale}
            translateY={phoneY}
            sweepAt={125}
          >
            {/* Mobile PediTalk Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 24px 16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <BrandLogoMark size={34} animateAt={65} />
                <span style={{ fontFamily: FONTS.sans, fontSize: 22, fontWeight: 800, letterSpacing: '-0.03em', color: COLORS.ink }}>
                  Pedi<span style={{ color: COLORS.emerald }}>Talk</span>
                </span>
              </div>
              <div
                style={{
                  padding: '7px 14px',
                  borderRadius: 999,
                  border: `1.5px solid ${COLORS.border}`,
                  backgroundColor: COLORS.white,
                  fontFamily: FONTS.sans,
                  fontSize: 12,
                  fontWeight: 700,
                  color: COLORS.ink,
                }}
              >
                Sign In / Save
              </div>
            </div>

            {/* Mobile Hero Headline */}
            <div style={{ padding: '14px 26px 0', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  alignSelf: 'flex-start',
                  gap: 7,
                  padding: '6px 12px',
                  borderRadius: 999,
                  backgroundColor: COLORS.white,
                  border: `1px solid ${COLORS.border}`,
                  fontFamily: FONTS.mono,
                  fontSize: 10,
                  fontWeight: 700,
                  color: COLORS.ink,
                }}
              >
                <span style={{ width: 7, height: 7, borderRadius: 999, backgroundColor: COLORS.emerald }} />
                Free · Stored on your device
              </div>

              <div
                style={{
                  fontFamily: FONTS.sans,
                  fontSize: 39,
                  fontWeight: 800,
                  letterSpacing: '-0.04em',
                  lineHeight: 1.03,
                  color: COLORS.ink,
                }}
              >
                Walk into your next checkup{' '}
                <span style={{ color: COLORS.emerald }}>ready</span> in 30 seconds.
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <div
                  style={{
                    padding: '12px 20px',
                    borderRadius: 999,
                    backgroundColor: COLORS.ink,
                    color: COLORS.ivory,
                    fontFamily: FONTS.sans,
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  Build My Pass ↓
                </div>
                <div
                  style={{
                    padding: '12px 18px',
                    borderRadius: 999,
                    backgroundColor: COLORS.white,
                    border: `1.5px solid ${COLORS.border}`,
                    color: COLORS.ink,
                    fontFamily: FONTS.sans,
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  Body Guide
                </div>
              </div>
            </div>

            {/* Live Checkup Pass preview inside phone */}
            <div style={{ padding: '22px 24px 0' }}>
              <div style={{ position: 'relative' }}>
                {/* Offset coral accent card matching Hero */}
                <div
                  style={{
                    position: 'absolute',
                    inset: '14px 16px -8px 26px',
                    borderRadius: 26,
                    backgroundColor: COLORS.coral,
                    transform: 'rotate(5deg)',
                  }}
                />
                <div
                  style={{
                    position: 'relative',
                    borderRadius: 26,
                    overflow: 'hidden',
                    backgroundColor: COLORS.emerald,
                    color: COLORS.ivory,
                    boxShadow: '0 22px 44px rgba(5,150,105,0.28)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '9px 18px',
                      backgroundColor: COLORS.amberBright,
                      color: COLORS.ink,
                      fontFamily: FONTS.mono,
                      fontSize: 10,
                      fontWeight: 800,
                      letterSpacing: '0.12em',
                    }}
                  >
                    <span>MODERATE · 6/10</span>
                    <span>PT-7K2M</span>
                  </div>
                  <div style={{ padding: '14px 18px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div>
                      <div style={{ fontFamily: FONTS.sans, fontSize: 16, fontWeight: 800 }}>
                        Maya Patel · Age 16
                      </div>
                      <div style={{ fontFamily: FONTS.sans, fontSize: 11, opacity: 0.82 }}>Self / Teen · 118 lbs</div>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {['Sleep & Fatigue', 'Headaches', 'Lightheaded'].map((chip) => (
                        <span
                          key={chip}
                          style={{
                            padding: '5px 10px',
                            borderRadius: 8,
                            backgroundColor: 'rgba(250,248,245,0.22)',
                            fontFamily: FONTS.sans,
                            fontSize: 10.5,
                            fontWeight: 700,
                          }}
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                    <div
                      style={{
                        padding: '10px 12px',
                        borderRadius: 14,
                        backgroundColor: COLORS.coral,
                        color: COLORS.ink,
                        fontFamily: FONTS.sans,
                        fontSize: 12,
                        fontWeight: 800,
                      }}
                    >
                      “Is it worth checking my iron stores?”
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '9px 11px',
                        borderRadius: 14,
                        backgroundColor: COLORS.ivory,
                        color: COLORS.ink,
                      }}
                    >
                      <CrispQrSvg size={50} />
                      <div style={{ fontFamily: FONTS.mono, fontSize: 9.5, fontWeight: 700, lineHeight: 1.4 }}>
                        SCAN FOR DOCTOR
                        <br />
                        <span style={{ color: COLORS.muted, fontFamily: FONTS.sans, fontWeight: 600 }}>
                          Full clean summary
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </IPhoneMockup>

          {/* Left floating glassmorphic HR badge */}
          <GlassBadge
            delay={95}
            floatOffset={10}
            style={{ position: 'absolute', left: -120, top: 260, zIndex: 25 }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 16,
                backgroundColor: 'rgba(249,115,22,0.16)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 24,
                color: COLORS.coral,
                fontWeight: 800,
              }}
            >
              ♥
            </div>
            <div>
              <div style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 700, color: COLORS.muted, letterSpacing: '0.14em' }}>
                RESTING
              </div>
              <div style={{ fontFamily: FONTS.mono, fontSize: 28, fontWeight: 800, color: COLORS.ink }}>
                {bpm} <span style={{ fontSize: 16, color: COLORS.muted }}>bpm</span>
              </div>
            </div>
          </GlassBadge>

          {/* Right floating glassmorphic audience badge */}
          <GlassBadge
            delay={125}
            floatOffset={45}
            style={{ position: 'absolute', right: -108, bottom: 170, zIndex: 25 }}
          >
            <div>
              <div style={{ fontFamily: FONTS.sans, fontSize: 22, fontWeight: 800, color: COLORS.ink }}>
                Parents · Teens · Pre-Meds
              </div>
              <div style={{ fontFamily: FONTS.sans, fontSize: 16, fontWeight: 600, color: COLORS.emerald }}>
                No account required
              </div>
            </div>
          </GlassBadge>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
