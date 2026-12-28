import React from 'react'
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { Check, LocateFixed, MapPin, Navigation, Pause, Pin, Play, Timer } from 'lucide-react'
import { APPLE_SPRING, COLORS, FONTS, TAP_SPRING } from '../theme'
import { AnimatedCursor, BrandEndCard, CaptionStrip, HighlightStage, HookHeader, SiteFooter, SfxTrack } from '../components/LaunchKit'

const QUICK_PINS = ['Is this normal for my age?', 'When should we worry or come back?', 'What can I do at home?']

function formatClock(total: number) {
  const safe = Math.max(0, total)
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export const HighlightPlaybook: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const panelIn = spring({ frame: frame - 30, fps, config: APPLE_SPRING })
  const started = frame >= 100
  const pinned = frame >= 242
  const located = frame >= 364
  const searched = frame >= 430

  const pinPop = spring({ frame: frame - 244, fps, config: TAP_SPRING })
  const locPop = spring({ frame: frame - 366, fps, config: TAP_SPRING })
  const findPop = spring({ frame: frame - 432, fps, config: TAP_SPRING })
  const pulse = searched ? 1 + Math.sin(Math.max(0, frame - 432) / 8) * 0.012 : 1

  const elapsed = frame < 100 ? 0 : Math.min(342, Math.floor((frame - 100) * 1.0))
  const remaining = 900 - elapsed
  const phaseTitle = elapsed < 300 ? 'The first five minutes' : 'Say it in 30 seconds'
  const progressPct = (elapsed / 900) * 100

  const events = [
    { at: 2, sound: 'whoosh' as const, volume: 0.45 },
    { at: 100, sound: 'click' as const },
    { at: 108, sound: 'pop' as const },
    { at: 240, sound: 'click' as const },
    { at: 250, sound: 'pop' as const },
    { at: 362, sound: 'click' as const },
    { at: 372, sound: 'pop' as const },
    { at: 426, sound: 'click' as const },
    { at: 436, sound: 'pop' as const },
    { at: 500, sound: 'whoosh' as const },
  ]

  const caption =
    frame < 100
      ? 'Hit start — pace every minute of the visit'
      : frame < 240
        ? 'Pin your top questions so none get lost'
        : frame < 362
          ? 'Pins attach to your latest Checkup Pass'
          : 'Find pediatric urgent care nearby, fast'

  const sectionStyle: React.CSSProperties = {
    borderRadius: 28,
    backgroundColor: COLORS.ivory,
    border: `1.5px solid ${COLORS.border}`,
    padding: 22,
  }

  return (
    <HighlightStage>
      <SfxTrack events={events} />
      <HookHeader eyebrow="Visit Playbook" lines={['Own Your', <span key="mv">15-Min <span style={{ color: COLORS.emerald }}>Visit</span></span>]} />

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
            padding: 26,
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          {/* SECTION A: Live 15-minute visit pacer */}
          <div style={sectionStyle}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    fontFamily: FONTS.mono,
                    fontSize: 14,
                    fontWeight: 800,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: COLORS.coral,
                  }}
                >
                  <Timer size={18} color={COLORS.coral} strokeWidth={2.8} />
                  Live 15-minute visit pacer
                </span>
                <span style={{ fontFamily: FONTS.mono, fontSize: 58, fontWeight: 800, letterSpacing: '-0.03em', color: COLORS.ink, lineHeight: 1.02 }}>
                  {formatClock(elapsed)}
                </span>
                <span style={{ fontFamily: FONTS.sans, fontSize: 18, fontWeight: 600, color: COLORS.muted }}>
                  {remaining > 0 ? `${formatClock(remaining)} left` : 'Time is up — ask your top question'} · Now:{' '}
                  <span style={{ color: COLORS.ink, fontWeight: 800 }}>{phaseTitle}</span>
                </span>
              </div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '14px 22px',
                  borderRadius: 999,
                  backgroundColor: started ? COLORS.secondary : COLORS.emerald,
                  color: started ? COLORS.ink : COLORS.ivory,
                  fontFamily: FONTS.sans,
                  fontSize: 20,
                  fontWeight: 800,
                  boxShadow: started ? 'none' : '0 12px 26px rgba(5,150,105,0.26)',
                  whiteSpace: 'nowrap',
                }}
              >
                {started ? <Pause size={20} color={COLORS.ink} strokeWidth={2.8} /> : <Play size={20} color={COLORS.ivory} strokeWidth={2.8} />}
                {started ? 'Pause' : 'Start visit'}
              </div>
            </div>

            {/* Progress bar */}
            <div style={{ marginTop: 16, height: 14, borderRadius: 999, backgroundColor: COLORS.secondary, overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${progressPct}%`,
                  borderRadius: 999,
                  background: `linear-gradient(90deg, ${COLORS.emerald}, ${COLORS.coral})`,
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontFamily: FONTS.mono, fontSize: 13.5, fontWeight: 800, color: COLORS.muted }}>
              {['0:00', '5:00', '7:00', '12:00', '15:00'].map((t) => (
                <span key={t} style={{ color: elapsed >= parseInt(t) * 60 && parseInt(t) < 15 ? COLORS.emeraldDeep : COLORS.muted }}>
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* SECTION B: Pinned questions */}
          <div style={sectionStyle}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  fontFamily: FONTS.mono,
                  fontSize: 14,
                  fontWeight: 800,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: COLORS.coral,
                }}
              >
                <Pin size={18} color={COLORS.coral} strokeWidth={2.8} />
                Pin doctor questions
              </span>
              {pinned ? (
                <span
                  style={{
                    padding: '5px 13px',
                    borderRadius: 999,
                    backgroundColor: 'rgba(5,150,105,0.12)',
                    color: COLORS.emeraldDeep,
                    fontFamily: FONTS.mono,
                    fontSize: 14,
                    fontWeight: 800,
                    transform: `scale(${interpolate(pinPop, [0, 1], [0.6, 1])})`,
                  }}
                >
                  1 pinned
                </span>
              ) : null}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
              {QUICK_PINS.map((q) => {
                const active = pinned && q === QUICK_PINS[1]
                return (
                  <span
                    key={q}
                    style={{
                      padding: '11px 16px',
                      borderRadius: 999,
                      border: `2px solid ${active ? COLORS.emerald : COLORS.border}`,
                      backgroundColor: active ? COLORS.emerald : COLORS.white,
                      color: active ? COLORS.ivory : COLORS.ink,
                      fontFamily: FONTS.sans,
                      fontSize: 17.5,
                      fontWeight: 700,
                      transform: active ? `scale(${interpolate(pinPop, [0, 1], [0.92, 1])})` : undefined,
                    }}
                  >
                    + {q}
                  </span>
                )
              })}
            </div>

            {pinned ? (
              <div
                style={{
                  marginTop: 12,
                  padding: '12px 16px',
                  borderRadius: 20,
                  backgroundColor: COLORS.emeraldSoft,
                  border: `1.5px solid rgba(5,150,105,0.28)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  transform: `translateY(${interpolate(pinPop, [0, 1], [18, 0])}px) scale(${interpolate(pinPop, [0, 1], [0.96, 1])})`,
                  opacity: interpolate(pinPop, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: FONTS.sans, fontSize: 19, fontWeight: 800, color: COLORS.ink }}>
                  <Pin size={18} color={COLORS.emerald} strokeWidth={2.6} />
                  “When should we worry or come back?”
                </span>
                <span
                  style={{
                    padding: '5px 12px',
                    borderRadius: 999,
                    backgroundColor: COLORS.emerald,
                    color: COLORS.ivory,
                    fontFamily: FONTS.mono,
                    fontSize: 12.5,
                    fontWeight: 800,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Pinned
                </span>
              </div>
            ) : null}
          </div>

          {/* SECTION C: Urgent care finder */}
          <div style={sectionStyle}>
            <div style={{ fontFamily: FONTS.sans, fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em', color: COLORS.ink }}>
              Need care now?
            </div>
            <div style={{ marginTop: 3, fontFamily: FONTS.sans, fontSize: 16.5, fontWeight: 600, color: COLORS.muted }}>
              Find a pediatric urgent care clinic nearby.
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 14 }}>
              <div
                style={{
                  flex: 1,
                  height: 56,
                  borderRadius: 999,
                  backgroundColor: COLORS.white,
                  border: `2px solid ${COLORS.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '0 18px',
                }}
              >
                <MapPin size={20} color={COLORS.emerald} strokeWidth={2.6} />
                <span style={{ fontFamily: FONTS.sans, fontSize: 19, fontWeight: 600, color: 'rgba(91,97,112,0.65)' }}>ZIP code</span>
              </div>
              <div
                style={{
                  height: 56,
                  borderRadius: 999,
                  padding: '0 18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  backgroundColor: located ? COLORS.emeraldSoft : COLORS.white,
                  border: `2px solid ${located ? COLORS.emerald : COLORS.border}`,
                  color: located ? COLORS.emeraldDeep : COLORS.ink,
                  fontFamily: FONTS.sans,
                  fontSize: 19,
                  fontWeight: 800,
                  whiteSpace: 'nowrap',
                  transform: `scale(${interpolate(locPop, [0, 1], [0.93, 1])})`,
                }}
              >
                {located ? <Check size={19} color={COLORS.emeraldDeep} strokeWidth={3} /> : <LocateFixed size={19} color={COLORS.emerald} strokeWidth={2.6} />}
                {located ? 'Location set' : 'Use my location'}
              </div>
            </div>

            <div
              style={{
                marginTop: 12,
                height: 62,
                borderRadius: 999,
                backgroundColor: COLORS.emerald,
                color: COLORS.ivory,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                fontFamily: FONTS.sans,
                fontSize: 21.5,
                fontWeight: 800,
                boxShadow: located ? '0 16px 32px rgba(5,150,105,0.3)' : 'none',
                opacity: located ? 1 : 0.62,
                transform: `scale(${(searched ? interpolate(findPop, [0, 1], [0.96, 1]) : 1) * pulse})`,
              }}
            >
              {searched ? <Check size={22} color={COLORS.ivory} strokeWidth={3} /> : <Navigation size={21} color={COLORS.ivory} strokeWidth={2.6} />}
              {searched ? 'Pediatric urgent care map opened' : 'Find Nearest Pediatric Urgent Care'}
            </div>

            {located ? (
              <div
                style={{
                  marginTop: 10,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontFamily: FONTS.sans,
                  fontSize: 15.5,
                  fontWeight: 700,
                  color: COLORS.emeraldDeep,
                  opacity: interpolate(locPop, [0, 0.5], [0, 1], { extrapolateRight: 'clamp' }),
                }}
              >
                <Check size={16} color={COLORS.emeraldDeep} strokeWidth={3} />
                Using your current location · opens Google Maps
              </div>
            ) : null}
          </div>
        </div>

        <AnimatedCursor
          color={COLORS.emerald}
          visibleFrom={36}
          hideAt={490}
          path={[
            { at: 36, x: 920, y: 520 },
            { at: 90, x: 789, y: 76 },
            { at: 180, x: 789, y: 76 },
            { at: 230, x: 479, y: 333 },
            { at: 310, x: 479, y: 333 },
            { at: 352, x: 770, y: 626 },
            { at: 386, x: 770, y: 626 },
            { at: 418, x: 460, y: 697 },
          ]}
          taps={[{ at: 100 }, { at: 240 }, { at: 362 }, { at: 426 }]}
        />
      </div>

      <CaptionStrip text={caption} />
      <SiteFooter />
      <BrandEndCard at={500} tag="Visit Playbook" title="Own every minute of the 15-minute visit." />
    </HighlightStage>
  )
}
