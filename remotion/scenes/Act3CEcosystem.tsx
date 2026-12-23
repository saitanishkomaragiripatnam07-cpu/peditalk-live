import React from 'react'
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { APPLE_SPRING, COLORS, FONTS, SAFE } from '../theme'
import { AmbientBackdrop, CheckIcon, GlassBadge, MaskedLine, PillEyebrow } from '../components/MotionKit'

/**
 * ACT 3C — Complete Toolkit Ecosystem (35–45s, 600 frames @ 60fps)
 * Stacked glassmorphic bento cards showcasing the current feature set:
 * - 8-Tile Tap-to-Explore Body & Wellness Guide
 * - AAP Normal Pediatric Vitals & Sleep Benchmarks
 * - 15-Minute Checkup Playbook + Live Visit Pacer (15:00 timer + checklist)
 * - EN | ES Pass Switcher + Plain-English Medical Word Decoder
 * - Urgent Care & Nurse Line Finder + After-Visit Tracker + Saved Wallet
 */
export const Act3CEcosystem: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  // Switch between Infant -> Child -> Adolescent inside Vitals card
  const ageIndex = frame < 200 ? 0 : frame < 360 ? 1 : 2
  const ageData = [
    { label: 'Infant', range: 'Under 1', hr: '120', breath: '40', sleep: '14h' },
    { label: 'Child', range: 'Ages 6–12', hr: '90', breath: '22', sleep: '10h' },
    { label: 'Adolescent', range: 'Ages 13–18', hr: '72', breath: '16', sleep: '9h' },
  ][ageIndex]

  const card1 = spring({ frame: frame - 16, fps, config: APPLE_SPRING })
  const card2 = spring({ frame: frame - 70, fps, config: APPLE_SPRING })
  const card3 = spring({ frame: frame - 150, fps, config: APPLE_SPRING })
  const card4 = spring({ frame: frame - 230, fps, config: APPLE_SPRING })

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
          gap: 24,
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12 }}>
          <PillEyebrow text="Before · During · After the visit" delay={0} accent={COLORS.emerald} />
          <MaskedLine
            delay={6}
            style={{
              fontFamily: FONTS.sans,
              fontSize: 60,
              fontWeight: 800,
              letterSpacing: '-0.04em',
              color: COLORS.ink,
              lineHeight: 1.04,
            }}
          >
            Everything you need — in one calm app
          </MaskedLine>
        </div>

        {/* 1. Body & Wellness Guide */}
        <div
          style={{
            borderRadius: 34,
            backgroundColor: COLORS.white,
            border: `2px solid ${COLORS.border}`,
            padding: '24px 28px',
            boxShadow: '0 20px 50px rgba(17,24,39,0.08)',
            transform: `translateY(${interpolate(card1, [0, 1], [60, 0])}px) scale(${interpolate(card1, [0, 1], [0.92, 1])})`,
            opacity: interpolate(card1, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <span style={{ fontFamily: FONTS.sans, fontSize: 26, fontWeight: 800, color: COLORS.ink }}>
              8-Tile Body &amp; Wellness Guide
            </span>
            <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, color: COLORS.coral }}>TAP TO EXPLORE</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
            {[
              'Head & Ears',
              'Throat',
              'Lungs',
              'Heart',
              'Stomach',
              'Sleep',
              'Sports',
              'Stress',
            ].map((t, i) => {
              const active = i === 3 || i === 5
              return (
                <div
                  key={t}
                  style={{
                    padding: '13px 10px',
                    borderRadius: 16,
                    textAlign: 'center',
                    backgroundColor: active ? COLORS.emerald : COLORS.ivory,
                    color: active ? COLORS.ivory : COLORS.ink,
                    border: `1.5px solid ${active ? COLORS.emerald : COLORS.border}`,
                    fontFamily: FONTS.sans,
                    fontSize: 16,
                    fontWeight: 800,
                  }}
                >
                  {t}
                </div>
              )
            })}
          </div>
        </div>

        {/* 2. AAP Normal Pediatric Vitals & Sleep Benchmarks */}
        <div
          style={{
            borderRadius: 34,
            backgroundColor: COLORS.ink,
            color: COLORS.ivory,
            padding: '24px 28px',
            boxShadow: '0 26px 60px rgba(17,24,39,0.2)',
            transform: `translateY(${interpolate(card2, [0, 1], [60, 0])}px) scale(${interpolate(card2, [0, 1], [0.92, 1])})`,
            opacity: interpolate(card2, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div>
              <div style={{ fontFamily: FONTS.sans, fontSize: 25, fontWeight: 800 }}>AAP Vitals &amp; Sleep Benchmarks</div>
              <div style={{ fontFamily: FONTS.mono, fontSize: 13, color: COLORS.emeraldLight, marginTop: 2 }}>
                {ageData.label} · {ageData.range}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, backgroundColor: 'rgba(255,255,255,0.1)', padding: 5, borderRadius: 999 }}>
              {['Infant', 'Child', 'Teen'].map((lbl, idx) => (
                <span
                  key={lbl}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 999,
                    backgroundColor: idx === ageIndex ? COLORS.emerald : 'transparent',
                    fontFamily: FONTS.sans,
                    fontSize: 14,
                    fontWeight: 700,
                    color: COLORS.ivory,
                  }}
                >
                  {lbl}
                </span>
              ))}
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            {[
              { k: 'RESTING HR', v: `${ageData.hr}`, u: 'bpm' },
              { k: 'BREATHING', v: `${ageData.breath}`, u: '/min' },
              { k: 'SLEEP TARGET', v: ageData.sleep, u: 'daily' },
            ].map((s) => (
              <div
                key={s.k}
                style={{
                  borderRadius: 20,
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  padding: '14px 16px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 700, opacity: 0.65 }}>{s.k}</div>
                <div style={{ fontFamily: FONTS.sans, fontSize: 42, fontWeight: 800, color: COLORS.emeraldLight, lineHeight: 1.1 }}>
                  {s.v}
                </div>
                <div style={{ fontFamily: FONTS.mono, fontSize: 12, opacity: 0.75 }}>{s.u}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Side-by-side Quiz & Plain-English Decoder */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 16,
            transform: `translateY(${interpolate(card3, [0, 1], [60, 0])}px) scale(${interpolate(card3, [0, 1], [0.92, 1])})`,
            opacity: interpolate(card3, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <div
            style={{
              borderRadius: 30,
              backgroundColor: COLORS.coralSoft,
              border: `2px solid ${COLORS.coral}`,
              padding: '22px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 800, color: COLORS.coral }}>
                15-MIN CHECKUP PLAYBOOK
              </div>
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: 999,
                  backgroundColor: COLORS.ink,
                  color: COLORS.ivory,
                  fontFamily: FONTS.mono,
                  fontSize: 16,
                  fontWeight: 800,
                }}
              >
                15:00
              </span>
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 25, fontWeight: 800, color: COLORS.ink, lineHeight: 1.15 }}>
              Live Visit Pacer
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {['Ask your #1 question', 'Share symptoms & allergies', 'Repeat the care plan'].map((item, idx) => {
                const done = frame >= 230 + idx * 22
                return (
                  <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: 999,
                        backgroundColor: done ? COLORS.emerald : COLORS.white,
                        border: `2px solid ${done ? COLORS.emerald : COLORS.border}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {done && <CheckIcon size={11} color={COLORS.ivory} strokeWidth={4} />}
                    </span>
                    <span style={{ fontFamily: FONTS.sans, fontSize: 15, fontWeight: 700, color: COLORS.ink }}>{item}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <div
            style={{
              borderRadius: 30,
              backgroundColor: COLORS.white,
              border: `2px solid ${COLORS.border}`,
              padding: '22px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 800, color: COLORS.emerald }}>
                MEDICAL WORD DECODER
              </div>
              <div style={{ display: 'flex', gap: 4, backgroundColor: COLORS.secondary, padding: 3, borderRadius: 999 }}>
                {['EN', 'ES'].map((lang) => (
                  <span
                    key={lang}
                    style={{
                      padding: '3px 10px',
                      borderRadius: 999,
                      backgroundColor: lang === 'ES' ? COLORS.emerald : 'transparent',
                      color: lang === 'ES' ? COLORS.ivory : COLORS.ink,
                      fontFamily: FONTS.mono,
                      fontSize: 11,
                      fontWeight: 800,
                    }}
                  >
                    {lang}
                  </span>
                ))}
              </div>
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 25, fontWeight: 800, color: COLORS.ink, lineHeight: 1.15 }}>
              “Ferritin” → Iron storage
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 16, fontWeight: 600, color: COLORS.muted }}>
              Plain-English definitions. EN | ES pass switcher.
            </div>
          </div>
        </div>

        {/* 4. Playbook + Wallet + Weekly Digest strip */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 14,
            marginTop: 6,
            transform: `translateY(${interpolate(card4, [0, 1], [40, 0])}px)`,
            opacity: interpolate(card4, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <GlassBadge delay={235} floatOffset={0}>
            <span style={{ fontFamily: FONTS.sans, fontSize: 22, fontWeight: 800, color: COLORS.ink }}>
              🩺 Urgent Care &amp; Nurse Line Finder
            </span>
          </GlassBadge>
          <GlassBadge delay={260} floatOffset={25}>
            <span style={{ fontFamily: FONTS.sans, fontSize: 22, fontWeight: 800, color: COLORS.ink }}>
              📝 After-Visit Tracker
            </span>
          </GlassBadge>
          <GlassBadge delay={285} floatOffset={50}>
            <span style={{ fontFamily: FONTS.sans, fontSize: 22, fontWeight: 800, color: COLORS.ink }}>
              💼 Saved Passes Wallet
            </span>
          </GlassBadge>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
