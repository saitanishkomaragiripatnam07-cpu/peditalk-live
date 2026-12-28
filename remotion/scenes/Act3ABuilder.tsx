import React from 'react'
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { APPLE_SPRING, COLORS, FONTS, SAFE, TAP_SPRING } from '../theme'
import { AmbientBackdrop, CheckIcon, GlassBadge, MaskedLine, PillEyebrow, TapRipple } from '../components/MotionKit'
import { IPhoneMockup } from '../components/IPhoneMockup'

/**
 * ACT 3A — Complete 4-Step Checkup Pass Builder (13–24s, 660 frames @ 60fps)
 * Zoomed vertical camera inside iPhone:
 * - 0–160f:   Step 1 Patient (Name, Age, Optional Weight, Relationship)
 * - 160–360f: Step 2 Multi-select symptoms + Custom Unlisted Symptom chip!
 * - 360–510f: Step 3 Clinical Context (Duration, Course, Allergies, Meds, Red-Flag check)
 * - 510–660f: Step 4 Urgency 1–10 slider gliding Low → Moderate → High + Priority Question
 */
export const Act3ABuilder: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const activeStep = frame < 155 ? 0 : frame < 355 ? 1 : frame < 505 ? 2 : 3
  const stepNames = ['Patient', 'Symptoms', 'Context', 'Urgency']

  // Smooth Apple-style zoom into phone viewport
  const zoom = spring({ frame, fps, config: APPLE_SPRING })
  const phoneScale = interpolate(zoom, [0, 1], [0.88, 1.03])

  // Step 2 animated multi-select taps
  const selSleep = frame >= 185
  const selHead = frame >= 220
  const selCustom = frame >= 285
  const customTypedFull = 'Lightheaded standing up'
  const typedChars = Math.max(0, Math.min(customTypedFull.length, Math.floor((frame - 245) / 1.4)))
  const typedText = frame >= 245 ? customTypedFull.slice(0, typedChars) : ''

  // Step 3 animated safety & context selections
  const selDuration = frame >= 385
  const selCourse = frame >= 415
  const selFlag = frame >= 455

  // Step 4 smooth Urgency slider 3 -> 6 -> 8
  const sliderVal =
    frame < 520
      ? 3
      : Math.round(
          interpolate(frame, [520, 585, 625], [3, 6, 8], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        )

  const urgencyColor = sliderVal >= 8 ? COLORS.red : sliderVal >= 4 ? COLORS.amber : COLORS.emerald
  const urgencyBg = sliderVal >= 8 ? COLORS.redSoft : sliderVal >= 4 ? COLORS.amberSoft : COLORS.emeraldSoft
  const urgencyLabel = sliderVal >= 8 ? `HIGH · ${sliderVal}/10` : sliderVal >= 4 ? `MODERATE · ${sliderVal}/10` : `LOW · ${sliderVal}/10`

  const stepHeaders = [
    { eyebrow: '30-Second Checkup Pass · 1/4', title: 'Tap a saved child — everything auto-fills' },
    { eyebrow: 'Before the visit · 2/4', title: 'Pick ALL symptoms — or add your own' },
    { eyebrow: 'Before the visit · 3/4', title: 'Real context doctors actually need' },
    { eyebrow: 'Before the visit · 4/4', title: 'Set urgency & your #1 question' },
  ]
  const currentHeader = stepHeaders[activeStep]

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
        {/* Dynamic Act Header */}
        <div
          key={activeStep}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 14,
            minHeight: 158,
          }}
        >
          <PillEyebrow text={currentHeader.eyebrow} delay={0} accent={COLORS.emerald} />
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
            {currentHeader.title}
          </MaskedLine>
        </div>

        {/* Zoomed iPhone running live 4-step Checkup Pass Wizard */}
        <div style={{ position: 'relative', marginTop: 22 }}>
          <IPhoneMockup width={520} height={820} scale={phoneScale} rotateX={2} rotateY={0} screenBg={COLORS.white}>
            {/* Step Progress Bar inside phone */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '18px 26px 18px',
                borderBottom: `1.5px solid ${COLORS.border}`,
                backgroundColor: `${COLORS.ivory}AA`,
              }}
            >
              {stepNames.map((name, i) => (
                <div key={name} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ height: 7, borderRadius: 999, backgroundColor: COLORS.secondary, overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: i < activeStep ? '100%' : i === activeStep ? '60%' : '0%',
                        backgroundColor: COLORS.emerald,
                        borderRadius: 999,
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 10,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      textAlign: 'center',
                      color: i <= activeStep ? COLORS.emerald : COLORS.muted,
                    }}
                  >
                    {name}
                  </span>
                </div>
              ))}
            </div>

            {/* Inner Animated Step Views */}
            <div style={{ padding: '26px 26px', position: 'relative' }}>
              {/* STEP 1: 30-SECOND CHECKUP PASS + MULTI-CHILD PROFILES */}
              {activeStep === 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ fontFamily: FONTS.sans, fontSize: 28, fontWeight: 800, color: COLORS.ink, letterSpacing: '-0.03em' }}>
                    My children
                  </div>

                  {/* Saved child profile chips — tap to auto-fill */}
                  <div style={{ display: 'flex', gap: 10 }}>
                    {[
                      { name: 'Aarav', meta: 'Age 8 · Child', target: true },
                      { name: 'Maya', meta: 'Age 16 · Teen', target: false },
                      { name: 'Rohan', meta: 'Age 4 · Child', target: false },
                    ].map((c) => {
                      const active = c.target && frame >= 45
                      return (
                        <div
                          key={c.name}
                          style={{
                            flex: 1,
                            padding: '12px 8px',
                            borderRadius: 18,
                            textAlign: 'center',
                            backgroundColor: active ? COLORS.emerald : COLORS.ivory,
                            color: active ? COLORS.ivory : COLORS.ink,
                            border: `2px solid ${active ? COLORS.emerald : COLORS.border}`,
                          }}
                        >
                          <div style={{ fontFamily: FONTS.sans, fontSize: 16, fontWeight: 800 }}>{c.name}</div>
                          <div style={{ fontFamily: FONTS.mono, fontSize: 9.5, fontWeight: 700, opacity: active ? 0.88 : 0.6, marginTop: 2 }}>
                            {c.meta}
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div style={{ fontFamily: FONTS.mono, fontSize: 10.5, fontWeight: 800, color: frame >= 45 ? COLORS.emerald : COLORS.muted }}>
                    {frame >= 45 ? '✓ AUTO-FILLED FROM AARAV’S PROFILE' : 'TAP A SAVED PROFILE TO AUTO-FILL'}
                  </div>

                  <div
                    style={{
                      padding: '14px 18px',
                      borderRadius: 20,
                      border: `2.5px solid ${COLORS.emerald}`,
                      backgroundColor: COLORS.ivory,
                    }}
                  >
                    <div style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 700, color: COLORS.muted }}>PATIENT NAME</div>
                    <div style={{ fontFamily: FONTS.sans, fontSize: 22, fontWeight: 700, color: COLORS.ink, marginTop: 4 }}>
                      {frame >= 45 ? 'Aarav Patel' : 'Tap a profile…'}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div style={{ padding: '14px 18px', borderRadius: 20, border: `2px solid ${frame >= 45 ? COLORS.emerald : COLORS.border}`, backgroundColor: COLORS.ivory }}>
                      <div style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 700, color: COLORS.muted }}>AGE</div>
                      <div style={{ fontFamily: FONTS.sans, fontSize: 22, fontWeight: 800, color: COLORS.ink, marginTop: 4 }}>
                        {frame >= 45 ? '8' : '—'}
                      </div>
                    </div>
                    <div style={{ padding: '14px 18px', borderRadius: 20, border: `2px solid ${frame >= 45 ? COLORS.emerald : COLORS.border}`, backgroundColor: frame >= 45 ? COLORS.emeraldSoft : COLORS.ivory }}>
                      <div style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 700, color: COLORS.emerald }}>WEIGHT (DOSING)</div>
                      <div style={{ fontFamily: FONTS.sans, fontSize: 22, fontWeight: 800, color: COLORS.ink, marginTop: 4 }}>
                        {frame >= 45 ? '62 lbs' : '—'}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '12px 18px',
                      borderRadius: 18,
                      backgroundColor: frame >= 45 ? COLORS.redSoft : COLORS.ivory,
                      border: `2px solid ${frame >= 45 ? COLORS.red : COLORS.border}`,
                    }}
                  >
                    <div style={{ fontFamily: FONTS.mono, fontSize: 10.5, fontWeight: 800, color: frame >= 45 ? COLORS.red : COLORS.muted }}>
                      KNOWN ALLERGIES
                    </div>
                    <div style={{ fontFamily: FONTS.sans, fontSize: 17, fontWeight: 800, color: COLORS.ink, marginTop: 2 }}>
                      {frame >= 45 ? 'Penicillin' : '—'}
                    </div>
                  </div>

                  <div
                    style={{
                      marginTop: 6,
                      padding: '16px 24px',
                      borderRadius: 999,
                      backgroundColor: COLORS.ink,
                      color: COLORS.ivory,
                      textAlign: 'center',
                      fontFamily: FONTS.sans,
                      fontSize: 18,
                      fontWeight: 700,
                    }}
                  >
                    Next: Select all symptoms →
                  </div>
                  <TapRipple at={42} x={104} y={132} color={COLORS.emeraldLight} size={110} />
                  <TapRipple at={122} x={235} y={560} color={COLORS.emeraldLight} size={110} />
                </div>
              )}

              {/* STEP 2: MULTI-SELECT SYMPTOMS + CUSTOM UNLISTED */}
              {activeStep === 1 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontFamily: FONTS.sans, fontSize: 27, fontWeight: 800, color: COLORS.ink }}>
                      What&apos;s bothering you?
                    </div>
                    <span
                      style={{
                        padding: '6px 12px',
                        borderRadius: 999,
                        backgroundColor: COLORS.emeraldSoft,
                        color: COLORS.emerald,
                        fontFamily: FONTS.mono,
                        fontSize: 11,
                        fontWeight: 800,
                      }}
                    >
                      {(selSleep ? 1 : 0) + (selHead ? 1 : 0) + (selCustom ? 1 : 0)} selected
                    </span>
                  </div>

                  {/* 8 Symptom tiles (2x4) */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    {[
                      { label: 'Sleep & Fatigue', active: selSleep },
                      { label: 'Headaches & Pain', active: selHead },
                      { label: 'Fever & Cold', active: false },
                      { label: 'Stress & Focus', active: false },
                      { label: 'Sports & Joints', active: false },
                      { label: 'Skin & Allergies', active: false },
                      { label: 'Stomach & Digestion', active: false },
                      { label: 'Vaccines & Growth', active: false },
                    ].map((tile) => (
                      <div
                        key={tile.label}
                        style={{
                          padding: '15px 14px',
                          borderRadius: 18,
                          backgroundColor: tile.active ? COLORS.emerald : COLORS.ivory,
                          border: `2px solid ${tile.active ? COLORS.emerald : COLORS.border}`,
                          color: tile.active ? COLORS.ivory : COLORS.ink,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontFamily: FONTS.sans,
                          fontSize: 14,
                          fontWeight: 700,
                        }}
                      >
                        <span>{tile.label}</span>
                        {tile.active && <CheckIcon size={18} color={COLORS.ivory} strokeWidth={3.5} />}
                      </div>
                    ))}
                  </div>

                  {/* Custom Unlisted Symptom Box */}
                  <div
                    style={{
                      padding: '14px 16px',
                      borderRadius: 20,
                      border: `2.5px dashed ${COLORS.emerald}`,
                      backgroundColor: 'rgba(5,150,105,0.04)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ fontFamily: FONTS.sans, fontSize: 13, fontWeight: 800, color: COLORS.ink }}>
                      + Add any unlisted symptom
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <div
                        style={{
                          flex: 1,
                          padding: '11px 14px',
                          borderRadius: 14,
                          backgroundColor: COLORS.white,
                          border: `1.5px solid ${COLORS.border}`,
                          fontFamily: FONTS.sans,
                          fontSize: 14,
                          fontWeight: 600,
                          color: typedText ? COLORS.ink : COLORS.muted,
                          minHeight: 42,
                        }}
                      >
                        {selCustom ? 'Type another…' : typedText || 'e.g., Ankle swelling…'}
                      </div>
                      <div
                        style={{
                          padding: '11px 16px',
                          borderRadius: 14,
                          backgroundColor: COLORS.emerald,
                          color: COLORS.ivory,
                          fontFamily: FONTS.sans,
                          fontSize: 13,
                          fontWeight: 800,
                        }}
                      >
                        + Add
                      </div>
                    </div>
                    {selCustom && (
                      <div style={{ display: 'flex' }}>
                        <span
                          style={{
                            padding: '7px 14px',
                            borderRadius: 999,
                            backgroundColor: 'rgba(249,115,22,0.18)',
                            border: `1.5px solid ${COLORS.coral}`,
                            fontFamily: FONTS.sans,
                            fontSize: 13,
                            fontWeight: 800,
                            color: COLORS.ink,
                            transform: `scale(${spring({ frame: frame - 285, fps, config: TAP_SPRING })})`,
                          }}
                        >
                          Lightheaded standing up ×
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Animated Tap Ripples */}
                  <TapRipple at={183} x={115} y={88} color={COLORS.emerald} />
                  <TapRipple at={218} x={345} y={88} color={COLORS.emerald} />
                  <TapRipple at={283} x={418} y={392} color={COLORS.coral} />
                </div>
              )}

              {/* STEP 3: CLINICAL CONTEXT */}
              {activeStep === 2 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ fontFamily: FONTS.sans, fontSize: 26, fontWeight: 800, color: COLORS.ink }}>
                    Clinical Context
                  </div>

                  {/* Duration */}
                  <div>
                    <div style={{ fontFamily: FONTS.mono, fontSize: 10.5, fontWeight: 700, color: COLORS.muted, marginBottom: 8 }}>
                      DURATION &amp; PATTERN
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <div
                        style={{
                          padding: '13px 14px',
                          borderRadius: 16,
                          backgroundColor: selDuration ? COLORS.emerald : COLORS.ivory,
                          color: selDuration ? COLORS.ivory : COLORS.ink,
                          border: `2px solid ${selDuration ? COLORS.emerald : COLORS.border}`,
                          fontFamily: FONTS.sans,
                          fontSize: 14,
                          fontWeight: 700,
                        }}
                      >
                        A few weeks+
                      </div>
                      <div
                        style={{
                          padding: '13px 14px',
                          borderRadius: 16,
                          backgroundColor: selCourse ? COLORS.ink : COLORS.ivory,
                          color: selCourse ? COLORS.ivory : COLORS.ink,
                          border: `2px solid ${selCourse ? COLORS.ink : COLORS.border}`,
                          fontFamily: FONTS.sans,
                          fontSize: 14,
                          fontWeight: 700,
                        }}
                      >
                        Getting worse
                      </div>
                    </div>
                  </div>

                  {/* Safety Flag Checklist */}
                  <div
                    style={{
                      padding: 14,
                      borderRadius: 20,
                      backgroundColor: COLORS.secondary,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ fontFamily: FONTS.mono, fontSize: 10.5, fontWeight: 700, color: COLORS.ink }}>
                      SAFETY &amp; ASSOCIATED SYMPTOMS
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                      {['Fever', 'Trouble breathing', 'Dizziness / fainting', 'Missed school', 'Rash'].map((flag) => {
                        const isPicked = selFlag && flag === 'Dizziness / fainting'
                        return (
                          <span
                            key={flag}
                            style={{
                              padding: '8px 12px',
                              borderRadius: 999,
                              backgroundColor: isPicked ? COLORS.red : COLORS.white,
                              color: isPicked ? COLORS.white : COLORS.ink,
                              fontFamily: FONTS.sans,
                              fontSize: 12.5,
                              fontWeight: 700,
                              border: `1.5px solid ${isPicked ? COLORS.red : COLORS.border}`,
                            }}
                          >
                            {isPicked ? '✓ ' : ''}
                            {flag}
                          </span>
                        )
                      })}
                    </div>
                  </div>

                  {/* Temp, Meds, Allergies */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div
                      style={{
                        padding: '13px 16px',
                        borderRadius: 16,
                        backgroundColor: COLORS.redSoft,
                        border: `2px solid ${COLORS.red}`,
                      }}
                    >
                      <div style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 800, color: COLORS.red }}>
                        KNOWN ALLERGIES
                      </div>
                      <div style={{ fontFamily: FONTS.sans, fontSize: 16, fontWeight: 800, color: COLORS.ink }}>
                        Penicillin
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <div style={{ padding: '12px 14px', borderRadius: 16, backgroundColor: COLORS.ivory, border: `1.5px solid ${COLORS.border}` }}>
                        <div style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 700, color: COLORS.muted }}>TEMP</div>
                        <div style={{ fontFamily: FONTS.sans, fontSize: 15, fontWeight: 700, color: COLORS.ink }}>98.6°F</div>
                      </div>
                      <div style={{ padding: '12px 14px', borderRadius: 16, backgroundColor: COLORS.ivory, border: `1.5px solid ${COLORS.border}` }}>
                        <div style={{ fontFamily: FONTS.mono, fontSize: 10, fontWeight: 700, color: COLORS.muted }}>MEDS TRIED</div>
                        <div style={{ fontFamily: FONTS.sans, fontSize: 15, fontWeight: 700, color: COLORS.ink }}>Ibuprofen 200mg</div>
                      </div>
                    </div>
                  </div>

                  <TapRipple at={383} x={115} y={118} color={COLORS.emerald} />
                  <TapRipple at={413} x={340} y={118} color={COLORS.ink} />
                  <TapRipple at={453} x={190} y={248} color={COLORS.red} />
                </div>
              )}

              {/* STEP 4: URGENCY SLIDER & PRIORITY QUESTION */}
              {activeStep === 3 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div style={{ fontFamily: FONTS.sans, fontSize: 27, fontWeight: 800, color: COLORS.ink }}>
                    Urgency &amp; #1 Question
                  </div>

                  {/* Color-coded live urgency card */}
                  <div
                    style={{
                      padding: 20,
                      borderRadius: 24,
                      backgroundColor: urgencyBg,
                      border: `2.5px solid ${urgencyColor}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 16,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontFamily: FONTS.sans, fontSize: 15, fontWeight: 800, color: COLORS.ink }}>
                        Impact Level (1–10)
                      </span>
                      <span
                        style={{
                          padding: '7px 14px',
                          borderRadius: 999,
                          backgroundColor: urgencyColor,
                          color: sliderVal >= 4 && sliderVal < 8 ? COLORS.ink : COLORS.white,
                          fontFamily: FONTS.mono,
                          fontSize: 12,
                          fontWeight: 800,
                        }}
                      >
                        {urgencyLabel}
                      </span>
                    </div>

                    {/* Visual slider track */}
                    <div style={{ position: 'relative', height: 14, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.85)' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${((sliderVal - 1) / 9) * 100}%`,
                          borderRadius: 999,
                          backgroundColor: urgencyColor,
                        }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          top: '50%',
                          left: `${((sliderVal - 1) / 9) * 100}%`,
                          transform: 'translate(-50%, -50%)',
                          width: 30,
                          height: 30,
                          borderRadius: 999,
                          backgroundColor: COLORS.white,
                          border: `4px solid ${urgencyColor}`,
                          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONTS.mono, fontSize: 10, fontWeight: 800 }}>
                      <span style={{ color: COLORS.emerald }}>1–3 LOW</span>
                      <span style={{ color: COLORS.amber }}>4–7 MODERATE</span>
                      <span style={{ color: COLORS.red }}>8–10 HIGH</span>
                    </div>
                  </div>

                  {/* Priority Question Box */}
                  <div
                    style={{
                      padding: 18,
                      borderRadius: 22,
                      backgroundColor: COLORS.coralSoft,
                      border: `2px solid ${COLORS.coral}`,
                    }}
                  >
                    <div style={{ fontFamily: FONTS.mono, fontSize: 10.5, fontWeight: 800, color: COLORS.coral }}>
                      PRIORITY QUESTION FOR DOCTOR
                    </div>
                    <div style={{ fontFamily: FONTS.sans, fontSize: 19, fontWeight: 800, color: COLORS.ink, marginTop: 8, lineHeight: 1.3 }}>
                      “Is it worth checking my iron stores, and when should we call back?”
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '18px 24px',
                      borderRadius: 999,
                      backgroundColor: COLORS.emerald,
                      color: COLORS.ivory,
                      textAlign: 'center',
                      fontFamily: FONTS.sans,
                      fontSize: 18,
                      fontWeight: 800,
                      boxShadow: '0 16px 32px rgba(5,150,105,0.28)',
                    }}
                  >
                    Generate Detailed Checkup Pass ✓
                  </div>
                </div>
              )}
            </div>
          </IPhoneMockup>

          {/* Floating Glassmorphic Contextual Callouts */}
          {activeStep === 1 && (
            <GlassBadge delay={286} exitAt={350} style={{ position: 'absolute', left: -95, bottom: 90, zIndex: 30 }}>
              <div style={{ fontFamily: FONTS.sans, fontSize: 22, fontWeight: 800, color: COLORS.ink }}>
                Never stuck in 1 box
              </div>
              <div style={{ width: 14, height: 14, borderRadius: 999, backgroundColor: COLORS.coral }} />
            </GlassBadge>
          )}
          {activeStep === 2 && (
            <GlassBadge delay={400} exitAt={500} style={{ position: 'absolute', right: -80, top: 180, zIndex: 30 }}>
              <div style={{ fontFamily: FONTS.sans, fontSize: 21, fontWeight: 800, color: COLORS.red }}>
                Allergy &amp; red-flag aware
              </div>
            </GlassBadge>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
