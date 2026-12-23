import React from 'react'
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { APPLE_SPRING, COLORS, FONTS, SAFE } from '../theme'
import { AmbientBackdrop, CrispQrSvg, GlassBadge, MaskedLine, PillEyebrow, SpecularSweep } from '../components/MotionKit'
import { BrandLogoMark } from '../components/BrandLogo'

/**
 * ACT 3B — Wallet Pass, Clean 1-Page Printout & Standalone QR Link (24–35s, 660 frames @ 60fps)
 * 0–310f:   Show to Doctor Mode — 3D Wallet Pass flip-in with EN | ES switcher + Doctor View highlight
 * 310–660f: Smooth Apple-style swap to crisp 1-Page QR printout clinic handout showing bold HIGH/MODERATE Urgency Banner + QR standalone summary badge
 */
export const Act3BPassPrint: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const showPrint = frame >= 310
  const passIn = spring({ frame: frame - 8, fps, config: APPLE_SPRING })
  const printIn = spring({ frame: frame - 315, fps, config: APPLE_SPRING })

  const passRotateY = interpolate(passIn, [0, 1], [-82, 0]) + Math.sin(frame / 48) * 3
  const passScale = interpolate(passIn, [0, 1], [0.78, 1])

  const printScale = interpolate(printIn, [0, 1], [0.85, 1])
  const printY = interpolate(printIn, [0, 1], [140, 0])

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
        <div
          key={showPrint ? 'print-head' : 'pass-head'}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 14,
            minHeight: 158,
          }}
        >
          <PillEyebrow
            text={showPrint ? 'Show to Doctor Mode · 1-Page QR Printout' : 'Show to Doctor Mode · EN | ES Pass'}
            delay={0}
            accent={showPrint ? COLORS.coral : COLORS.emerald}
          />
          <MaskedLine
            delay={4}
            style={{
              fontFamily: FONTS.sans,
              fontSize: 56,
              fontWeight: 800,
              letterSpacing: '-0.04em',
              color: COLORS.ink,
              lineHeight: 1.05,
              maxWidth: 880,
            }}
          >
            {showPrint ? '1-page QR printout for the exam room' : 'Show to Doctor Mode — your pass, EN or ES'}
          </MaskedLine>
        </div>

        {/* STAGE 1: 3D Apple-Wallet-Style Pass */}
        {!showPrint && (
          <div
            style={{
              position: 'relative',
              marginTop: 28,
              perspective: 1800,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 28,
            }}
          >
            <div
              style={{
                position: 'relative',
                width: 600,
                borderRadius: 42,
                overflow: 'hidden',
                backgroundColor: COLORS.emerald,
                color: COLORS.ivory,
                boxShadow: '0 40px 90px rgba(5,150,105,0.34), 0 12px 30px rgba(17,24,39,0.14)',
                transform: `scale(${passScale}) rotateY(${passRotateY}deg)`,
              }}
            >
              {/* Urgency Triage Bar */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '16px 32px',
                  backgroundColor: COLORS.red,
                  color: COLORS.white,
                  fontFamily: FONTS.mono,
                  fontSize: 16,
                  fontWeight: 800,
                  letterSpacing: '0.16em',
                }}
              >
                <span>▲ HIGH URGENCY · 8/10</span>
                <span>PT-7K2M</span>
              </div>

              <div style={{ padding: '26px 32px 30px', display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <BrandLogoMark size={48} />
                    <span style={{ fontFamily: FONTS.sans, fontSize: 28, fontWeight: 800 }}>PediTalk Pass</span>
                  </div>
                  <span style={{ fontFamily: FONTS.mono, fontSize: 15, opacity: 0.85 }}>Today · 8:15 AM</span>
                </div>

                {/* EN | ES Pass Switcher */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: 16,
                    backgroundColor: 'rgba(250,248,245,0.14)',
                  }}
                >
                  <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, letterSpacing: '0.12em', opacity: 0.85 }}>
                    PASS LANGUAGE · SHOW TO DOCTOR
                  </span>
                  <div style={{ display: 'flex', gap: 6, backgroundColor: 'rgba(17,24,39,0.25)', padding: 4, borderRadius: 999 }}>
                    {['EN', 'ES'].map((lang) => {
                      const active = lang === (frame >= 200 ? 'ES' : 'EN')
                      return (
                        <span
                          key={lang}
                          style={{
                            padding: '5px 16px',
                            borderRadius: 999,
                            backgroundColor: active ? COLORS.ivory : 'transparent',
                            color: active ? COLORS.ink : COLORS.ivory,
                            fontFamily: FONTS.mono,
                            fontSize: 13,
                            fontWeight: 800,
                          }}
                        >
                          {lang}
                        </span>
                      )
                    })}
                  </div>
                </div>

                <div
                  style={{
                    padding: '16px 20px',
                    borderRadius: 22,
                    backgroundColor: 'rgba(250,248,245,0.16)',
                  }}
                >
                  <div style={{ fontFamily: FONTS.sans, fontSize: 26, fontWeight: 800 }}>
                    Maya Patel · Age 16 · 118 lbs
                  </div>
                  <div style={{ fontFamily: FONTS.sans, fontSize: 17, opacity: 0.85, marginTop: 2 }}>
                    {frame >= 200 ? 'Adolescente · Empeorando · Hace unas semanas' : 'Self / Teen · Getting worse · A few weeks+'}
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {['Sleep & Fatigue', 'Headaches & Pain', 'Lightheaded standing up'].map((t) => (
                    <span
                      key={t}
                      style={{
                        padding: '9px 16px',
                        borderRadius: 12,
                        backgroundColor: 'rgba(250,248,245,0.22)',
                        fontFamily: FONTS.sans,
                        fontSize: 16,
                        fontWeight: 700,
                      }}
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                  <span
                    style={{
                      padding: '8px 14px',
                      borderRadius: 10,
                      backgroundColor: COLORS.red,
                      color: COLORS.white,
                      fontFamily: FONTS.sans,
                      fontSize: 15,
                      fontWeight: 800,
                    }}
                  >
                    Allergy: Penicillin
                  </span>
                  <span
                    style={{
                      padding: '8px 14px',
                      borderRadius: 10,
                      backgroundColor: 'rgba(17,24,39,0.28)',
                      fontFamily: FONTS.sans,
                      fontSize: 15,
                      fontWeight: 700,
                    }}
                  >
                    98.6°F · Meds logged
                  </span>
                </div>

                <div
                  style={{
                    padding: '18px 22px',
                    borderRadius: 22,
                    backgroundColor: COLORS.coral,
                    color: COLORS.ink,
                    fontFamily: FONTS.sans,
                    fontSize: 22,
                    fontWeight: 800,
                    lineHeight: 1.25,
                  }}
                >
                  “Is it worth checking my iron stores?”
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 20,
                    padding: '16px 20px',
                    borderRadius: 22,
                    backgroundColor: COLORS.ivory,
                    color: COLORS.ink,
                  }}
                >
                  <CrispQrSvg size={82} />
                  <div>
                    <div style={{ fontFamily: FONTS.mono, fontSize: 14, fontWeight: 800, letterSpacing: '0.14em' }}>
                      SCAN FOR DOCTOR SUMMARY
                    </div>
                    <div style={{ fontFamily: FONTS.sans, fontSize: 16, color: COLORS.muted, marginTop: 4 }}>
                      Opens standalone ?pass= page with zero clutter
                    </div>
                  </div>
                </div>
              </div>
              <SpecularSweep startFrame={95} duration={75} borderRadius={42} intensity={0.34} />
            </div>

            {/* 3 Quick Action Pills */}
            <div style={{ display: 'flex', gap: 14 }}>
              {[
                { label: 'Show to Doctor Mode', bg: COLORS.ink, fg: COLORS.ivory },
                { label: 'Print / Save PDF', bg: COLORS.emerald, fg: COLORS.ivory },
                { label: 'Share Link / QR', bg: COLORS.coral, fg: COLORS.ink },
              ].map((btn, i) => {
                const bp = spring({ frame: frame - (95 + i * 10), fps, config: APPLE_SPRING })
                return (
                  <div
                    key={btn.label}
                    style={{
                      padding: '16px 24px',
                      borderRadius: 999,
                      backgroundColor: btn.bg,
                      color: btn.fg,
                      fontFamily: FONTS.sans,
                      fontSize: 20,
                      fontWeight: 800,
                      boxShadow: '0 14px 28px rgba(17,24,39,0.14)',
                      transform: `translateY(${interpolate(bp, [0, 1], [30, 0])}px) scale(${interpolate(bp, [0, 1], [0.85, 1])})`,
                    }}
                  >
                    {btn.label}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* STAGE 2: Clean 1-Page Printable Clinic Handout */}
        {showPrint && (
          <div style={{ position: 'relative', marginTop: 28, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div
              style={{
                position: 'relative',
                width: 720,
                backgroundColor: COLORS.white,
                borderRadius: 30,
                padding: '34px 38px',
                border: `2px solid ${COLORS.border}`,
                boxShadow: '0 40px 100px rgba(17,24,39,0.18)',
                transform: `translateY(${printY}px) scale(${printScale})`,
                display: 'flex',
                flexDirection: 'column',
                gap: 18,
              }}
            >
              {/* Clinic Letterhead */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: `3px solid ${COLORS.ink}`,
                  paddingBottom: 14,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <BrandLogoMark size={44} />
                  <div>
                    <div style={{ fontFamily: FONTS.sans, fontSize: 26, fontWeight: 800, color: COLORS.ink, lineHeight: 1 }}>
                      Pedi<span style={{ color: COLORS.emerald }}>Talk</span>
                    </div>
                    <div style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 700, color: COLORS.muted, letterSpacing: '0.16em' }}>
                      PRE-VISIT CLINICAL INTAKE PASS
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right', fontFamily: FONTS.mono, fontSize: 12, color: COLORS.muted }}>
                  <div style={{ fontWeight: 800, color: COLORS.ink, fontSize: 14 }}>PT-7K2M</div>
                  <div>Today · 8:15 AM</div>
                </div>
              </div>

              {/* Bold Printable Urgency Banner */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '16px 20px',
                  borderRadius: 16,
                  backgroundColor: COLORS.redSoft,
                  border: `2px solid ${COLORS.red}`,
                  borderLeftWidth: 10,
                }}
              >
                <div>
                  <div style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 800, color: COLORS.red, letterSpacing: '0.18em' }}>
                    TRIAGE / SITUATION URGENCY
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
                    <span
                      style={{
                        padding: '4px 12px',
                        borderRadius: 8,
                        backgroundColor: COLORS.red,
                        color: COLORS.white,
                        fontFamily: FONTS.mono,
                        fontSize: 14,
                        fontWeight: 800,
                      }}
                    >
                      HIGH
                    </span>
                    <span style={{ fontFamily: FONTS.sans, fontSize: 26, fontWeight: 800, color: COLORS.ink }}>
                      Impact Score: 8 / 10
                    </span>
                  </div>
                </div>
                <div style={{ maxWidth: 220, textAlign: 'right', fontFamily: FONTS.sans, fontSize: 13, fontWeight: 700, color: COLORS.inkSoft }}>
                  High-risk symptom flagged. Mention immediately at check-in.
                </div>
              </div>

              {/* Demographics + Allergies row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: 12 }}>
                <div style={{ padding: '12px 14px', borderRadius: 14, backgroundColor: COLORS.ivory, border: `1.5px solid ${COLORS.border}` }}>
                  <div style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 700, color: COLORS.muted }}>PATIENT</div>
                  <div style={{ fontFamily: FONTS.sans, fontSize: 16, fontWeight: 800, color: COLORS.ink }}>Maya Patel · 16</div>
                </div>
                <div style={{ padding: '12px 14px', borderRadius: 14, backgroundColor: COLORS.ivory, border: `1.5px solid ${COLORS.border}` }}>
                  <div style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 700, color: COLORS.muted }}>WEIGHT</div>
                  <div style={{ fontFamily: FONTS.sans, fontSize: 16, fontWeight: 800, color: COLORS.ink }}>118 lbs</div>
                </div>
                <div style={{ padding: '12px 14px', borderRadius: 14, backgroundColor: COLORS.redSoft, border: `2px solid ${COLORS.red}` }}>
                  <div style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 800, color: COLORS.red }}>ALLERGIES</div>
                  <div style={{ fontFamily: FONTS.sans, fontSize: 16, fontWeight: 800, color: COLORS.ink }}>Penicillin</div>
                </div>
              </div>

              {/* Presenting Concerns + Narrative */}
              <div style={{ padding: '14px 18px', borderRadius: 16, border: `1.5px solid ${COLORS.border}` }}>
                <div style={{ fontFamily: FONTS.mono, fontSize: 10.5, fontWeight: 800, color: COLORS.emerald }}>
                  PRESENTING CONCERNS (3)
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                  {['Sleep & Fatigue', 'Headaches & Pain', 'Lightheaded standing up'].map((s) => (
                    <span
                      key={s}
                      style={{
                        padding: '5px 12px',
                        borderRadius: 8,
                        backgroundColor: COLORS.emeraldSoft,
                        color: COLORS.emeraldDeep,
                        fontFamily: FONTS.sans,
                        fontSize: 13,
                        fontWeight: 800,
                      }}
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <div style={{ fontFamily: FONTS.sans, fontSize: 14.5, color: COLORS.ink, marginTop: 10, lineHeight: 1.45 }}>
                  “Exhausted after 9 hrs sleep with afternoon headaches and dizziness before first period. Getting worse over a few weeks.”
                </div>
              </div>

              {/* Priority Question + QR + Doctor Notes */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 160px', gap: 14 }}>
                <div style={{ padding: '14px 18px', borderRadius: 16, backgroundColor: COLORS.coralSoft, border: `2px solid ${COLORS.coral}` }}>
                  <div style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 800, color: COLORS.coral }}>
                    PRIORITY QUESTION
                  </div>
                  <div style={{ fontFamily: FONTS.sans, fontSize: 17, fontWeight: 800, color: COLORS.ink, marginTop: 5 }}>
                    “Is it worth checking my iron stores?”
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 10,
                    borderRadius: 16,
                    backgroundColor: COLORS.ivory,
                    border: `1.5px solid ${COLORS.border}`,
                  }}
                >
                  <CrispQrSvg size={70} bg={COLORS.white} />
                </div>
              </div>

              <div style={{ padding: '10px 16px', borderRadius: 14, border: `1.5px dashed ${COLORS.border}`, color: COLORS.muted, fontFamily: FONTS.mono, fontSize: 11 }}>
                CLINICIAN NOTES &amp; CARE PLAN: _____________________________
              </div>

              <SpecularSweep startFrame={390} duration={72} borderRadius={30} intensity={0.4} />
            </div>

            {/* Standalone QR callout */}
            <GlassBadge delay={440} floatOffset={20} style={{ marginTop: 30 }}>
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 999,
                  backgroundColor: COLORS.emerald,
                }}
              />
              <span style={{ fontFamily: FONTS.sans, fontSize: 24, fontWeight: 800, color: COLORS.ink }}>
                1-page QR printout — scan to show your doctor, zero clutter
              </span>
            </GlassBadge>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
