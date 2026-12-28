import React from 'react'
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { Check, Flame, Lightbulb, X } from 'lucide-react'
import { APPLE_SPRING, COLORS, FONTS, TAP_SPRING } from '../theme'
import { AnimatedCursor, BrandEndCard, CaptionStrip, HighlightStage, HookHeader, SiteFooter, SfxTrack } from '../components/LaunchKit'

const OPTIONS = [
  { id: 'tape', label: 'Can I tape it and play tomorrow?', correct: false },
  { id: 'plate', label: 'Could this involve a growth plate?', correct: true },
  { id: 'mri', label: 'Do I need an MRI tonight?', correct: false },
]

export const HighlightCaseQuiz: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const panelIn = spring({ frame: frame - 30, fps, config: APPLE_SPRING })
  const answered = frame >= 180
  const revealPop = spring({ frame: frame - 186, fps, config: APPLE_SPRING })
  const pearlIn = spring({ frame: frame - 190, fps, config: APPLE_SPRING })
  const xpPop = spring({ frame: frame - 200, fps, config: TAP_SPRING })
  const streakPop = spring({ frame: frame - 186, fps, config: TAP_SPRING })

  const xp = frame < 186 ? 120 : Math.round(interpolate(frame, [186, 226], [120, 170], { extrapolateRight: 'clamp' }))
  const streak = frame >= 186 ? 5 : 4

  const events = [
    { at: 2, sound: 'whoosh' as const, volume: 0.45 },
    { at: 180, sound: 'click' as const },
    { at: 190, sound: 'pop' as const },
    { at: 208, sound: 'pop' as const },
    { at: 500, sound: 'whoosh' as const },
  ]

  const caption =
    frame < 180
      ? 'Read the vitals, then trust your clinical eye'
      : frame < 320
        ? 'Clinical Pearl + XP + streak on every case'
        : 'Learn the red flags before the visit'

  const optionStyle = (index: number): React.CSSProperties => {
    const opt = OPTIONS[index]
    if (!answered) {
      return {
        backgroundColor: COLORS.ivory,
        borderColor: COLORS.border,
        color: COLORS.ink,
        opacity: 1,
      }
    }
    if (opt.correct) {
      return {
        backgroundColor: COLORS.emerald,
        borderColor: COLORS.emerald,
        color: COLORS.ivory,
        opacity: 1,
        transform: `scale(${interpolate(revealPop, [0, 1], [0.96, 1])})`,
        boxShadow: '0 16px 34px rgba(5,150,105,0.28)',
      }
    }
    return {
      backgroundColor: COLORS.ivory,
      borderColor: COLORS.border,
      color: COLORS.ink,
      opacity: 0.45,
    }
  }

  return (
    <HighlightStage>
      <SfxTrack events={events} />
      <HookHeader eyebrow="Case Quiz" lines={['Test Your', <span key="ce">Clinical <span style={{ color: COLORS.emerald }}>Eye</span></span>]} />

      <div
        style={{
          position: 'absolute',
          left: 80,
          top: 430,
          width: 920,
          transform: `translateY(${interpolate(panelIn, [0, 1], [90, 0])}px) scale(${interpolate(panelIn, [0, 1], [0.93, 1])})`,
          opacity: interpolate(panelIn, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <div
          style={{
            position: 'relative',
            borderRadius: 46,
            backgroundColor: COLORS.white,
            border: `2px solid ${COLORS.border}`,
            boxShadow: '0 36px 80px rgba(17,24,39,0.14), 0 8px 20px rgba(17,24,39,0.05)',
            padding: 30,
          }}
        >
          {/* Top bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              {[
                { label: 'Sports Medicine', active: true },
                { label: 'Triage', active: false },
                { label: 'Dosing', active: false },
                { label: 'Everyday', active: false },
              ].map((tab) => (
                <span
                  key={tab.label}
                  style={{
                    padding: '9px 15px',
                    borderRadius: 999,
                    backgroundColor: tab.active ? COLORS.ink : COLORS.white,
                    border: `1.5px solid ${tab.active ? COLORS.ink : COLORS.border}`,
                    color: tab.active ? COLORS.ivory : COLORS.muted,
                    fontFamily: FONTS.sans,
                    fontSize: 16.5,
                    fontWeight: 800,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {tab.label}
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontFamily: FONTS.sans,
                  fontSize: 23,
                  fontWeight: 800,
                  color: COLORS.coral,
                  transform: `scale(${frame >= 186 ? interpolate(streakPop, [0, 1], [1.45, 1]) : 1})`,
                }}
              >
                <Flame size={25} color={COLORS.coral} strokeWidth={2.6} />
                {streak}
              </span>
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 22,
                  fontWeight: 800,
                  color: COLORS.emeraldDeep,
                  transform: `scale(${frame >= 200 ? interpolate(xpPop, [0, 1], [1.2, 1]) : 1})`,
                  display: 'inline-block',
                }}
              >
                {xp} XP
              </span>
            </div>
          </div>

          {/* Case meta */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 }}>
            <span style={{ fontFamily: FONTS.mono, fontSize: 15.5, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: COLORS.coral }}>
              Sports Medicine · 1/8
            </span>
            <div style={{ display: 'flex', gap: 5 }}>
              {Array.from({ length: 8 }).map((_, i) => (
                <span
                  key={i}
                  style={{
                    width: 22,
                    height: 6,
                    borderRadius: 999,
                    backgroundColor: i === 0 && answered ? COLORS.emerald : i === 0 ? COLORS.coral : COLORS.secondary,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Patient context */}
          <div
            style={{
              marginTop: 14,
              padding: '16px 20px',
              borderRadius: 24,
              backgroundColor: 'rgba(239,235,228,0.6)',
              border: `1.5px solid ${COLORS.border}`,
            }}
          >
            <div style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: COLORS.muted }}>
              Patient context &amp; vitals
            </div>
            <div style={{ marginTop: 5, fontFamily: FONTS.sans, fontSize: 20, fontWeight: 600, lineHeight: 1.32, color: COLORS.ink }}>
              16-year-old soccer player · HR 92, RR 18, Temp 98.4°F · Left ankle swollen, can walk with a limp, no deformity.
            </div>
          </div>

          {/* Prompt */}
          <div
            style={{
              marginTop: 18,
              fontFamily: FONTS.sans,
              fontSize: 31,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.14,
              color: COLORS.ink,
            }}
          >
            A 16-year-old twists an ankle in soccer. They can walk, and it swells. What do you ask first?
          </div>

          {/* Options */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 18 }}>
            {OPTIONS.map((opt, i) => {
              const style = optionStyle(i)
              const isChosenCorrect = answered && opt.correct
              return (
                <div
                  key={opt.id}
                  style={{
                    height: 72,
                    borderRadius: 24,
                    border: `2.5px solid`,
                    padding: '0 24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    fontFamily: FONTS.sans,
                    fontSize: 23,
                    fontWeight: 700,
                    boxShadow: answered && !opt.correct ? 'none' : '0 4px 12px rgba(17,24,39,0.04)',
                    ...style,
                  }}
                >
                  <span>{opt.label}</span>
                  {isChosenCorrect ? <Check size={27} color={COLORS.ivory} strokeWidth={3.2} /> : null}
                  {answered && !opt.correct && i === 0 ? <X size={25} color={COLORS.coral} strokeWidth={3} /> : null}
                </div>
              )
            })}
          </div>

          {/* Clinical pearl */}
          {answered ? (
            <div
              style={{
                marginTop: 18,
                padding: '20px 22px',
                borderRadius: 26,
                backgroundColor: COLORS.emeraldSoft,
                border: `1.5px solid rgba(5,150,105,0.3)`,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                transform: `translateY(${interpolate(pearlIn, [0, 1], [34, 0])}px) scale(${interpolate(pearlIn, [0, 1], [0.96, 1])})`,
                opacity: interpolate(pearlIn, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Lightbulb size={22} color={COLORS.emerald} strokeWidth={2.6} />
                <span style={{ fontFamily: FONTS.mono, fontSize: 14.5, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase', color: COLORS.emeraldDeep }}>
                  Clinical Pearl
                </span>
              </div>
              <span style={{ fontFamily: FONTS.sans, fontSize: 20.5, fontWeight: 700, lineHeight: 1.34, color: COLORS.ink }}>
                Growing bones often give at the growth plate before a ligament does. A foot that looks bent, numb, or unable to bear weight needs a same-day look.
              </span>
            </div>
          ) : null}

          {/* Bottom row */}
          {answered ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: 16,
                opacity: interpolate(pearlIn, [0, 0.5], [0, 1], { extrapolateRight: 'clamp' }),
              }}
            >
              <div
                style={{
                  padding: '18px 34px',
                  borderRadius: 999,
                  backgroundColor: COLORS.ink,
                  color: COLORS.ivory,
                  fontFamily: FONTS.sans,
                  fontSize: 22,
                  fontWeight: 800,
                }}
              >
                Next case →
              </div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '14px 22px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(249,115,22,0.13)',
                  border: `1.5px solid rgba(249,115,22,0.35)`,
                  fontFamily: FONTS.sans,
                  fontSize: 20,
                  fontWeight: 800,
                  color: COLORS.ink,
                  transform: `scale(${interpolate(xpPop, [0, 1], [0.7, 1])})`,
                }}
              >
                <Flame size={22} color={COLORS.coral} strokeWidth={2.6} />
                +50 XP · 5-day streak
              </div>
            </div>
          ) : null}
        </div>

        <AnimatedCursor
          color={COLORS.emerald}
          visibleFrom={36}
          hideAt={330}
          path={[
            { at: 36, x: 940, y: 420 },
            { at: 168, x: 460, y: 490 },
            { at: 204, x: 460, y: 490 },
            { at: 260, x: 740, y: 560 },
          ]}
          taps={[{ at: 180 }]}
        />
      </div>

      <CaptionStrip text={caption} />
      <SiteFooter />
      <BrandEndCard at={500} tag="Case Quiz" title="Sharpen your clinical eye, one case at a time." />
    </HighlightStage>
  )
}
