import React from 'react'
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { Activity, Thermometer } from 'lucide-react'
import { APPLE_SPRING, COLORS, FONTS } from '../theme'
import { AnimatedCursor, BrandEndCard, CaptionStrip, HighlightStage, HookHeader, SiteFooter, SfxTrack } from '../components/LaunchKit'

const ReadingBar: React.FC<{
  label: string
  typical: string
  badge: string
  badgeBg: string
  badgeColor: string
  zoneLeft: number
  zoneWidth: number
  markerPct: number
  markerColor: string
  feverZone?: boolean
  zoneAt: number
  markerAt: number
  icon: React.ReactNode
}> = ({
  label,
  typical,
  badge,
  badgeBg,
  badgeColor,
  zoneLeft,
  zoneWidth,
  markerPct,
  markerColor,
  feverZone = false,
  zoneAt,
  markerAt,
  icon,
}) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const zoneP = spring({ frame: frame - zoneAt, fps, config: APPLE_SPRING })
  const markerP = spring({ frame: frame - markerAt, fps, config: APPLE_SPRING })
  const badgeP = spring({ frame: frame - markerAt - 6, fps, config: APPLE_SPRING })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: FONTS.sans, fontSize: 23, fontWeight: 800, color: COLORS.ink }}>
          {icon}
          {label}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontFamily: FONTS.mono, fontSize: 15, fontWeight: 700, color: COLORS.muted }}>
          {typical}
          <span
            style={{
              padding: '6px 13px',
              borderRadius: 999,
              backgroundColor: badgeBg,
              color: badgeColor,
              fontFamily: FONTS.sans,
              fontSize: 16.5,
              fontWeight: 800,
              transform: `scale(${interpolate(badgeP, [0, 1], [0.6, 1])})`,
              opacity: interpolate(badgeP, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
            }}
          >
            {badge}
          </span>
        </span>
      </div>
      <div style={{ position: 'relative', height: 34, borderRadius: 999, backgroundColor: COLORS.secondary }}>
        <div
          style={{
            position: 'absolute',
            top: 5,
            bottom: 5,
            left: `${zoneLeft}%`,
            width: `${zoneWidth * zoneP}%`,
            borderRadius: 999,
            backgroundColor: 'rgba(5,150,105,0.18)',
            border: '1.5px solid rgba(5,150,105,0.35)',
          }}
        />
        {feverZone ? (
          <div
            style={{
              position: 'absolute',
              top: 5,
              bottom: 5,
              left: '81.5%',
              right: 0,
              borderRadius: 999,
              backgroundColor: 'rgba(220,38,38,0.16)',
              border: '1.5px solid rgba(220,38,38,0.4)',
              opacity: zoneP,
            }}
          />
        ) : null}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: `${interpolate(markerP, [0, 1], [8, markerPct])}%`,
            width: 34,
            height: 34,
            borderRadius: 999,
            backgroundColor: markerColor,
            border: `4px solid ${COLORS.white}`,
            boxShadow: '0 6px 16px rgba(17,24,39,0.25)',
            transform: 'translate(-50%, -50%)',
          }}
        />
      </div>
    </div>
  )
}

export const HighlightVitals: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const panelIn = spring({ frame: frame - 30, fps, config: APPLE_SPRING })
  const hrFocus = frame >= 106 && frame < 190
  const tempFocus = frame >= 190
  const alertIn = spring({ frame: frame - 335, fps, config: APPLE_SPRING })

  const hrText = '76'.slice(0, Math.max(0, Math.min(2, Math.floor((frame - 112) / 5))))
  const tempText = '100.8'.slice(0, Math.max(0, Math.min(5, Math.floor((frame - 198) / 6))))

  const events = [
    { at: 2, sound: 'whoosh' as const, volume: 0.45 },
    { at: 106, sound: 'click' as const },
    { at: 126, sound: 'pop' as const },
    { at: 190, sound: 'click' as const },
    { at: 230, sound: 'pop' as const },
    { at: 300, sound: 'pop' as const },
    { at: 342, sound: 'pop' as const },
    { at: 500, sound: 'whoosh' as const },
  ]

  const caption =
    frame < 106
      ? 'Start with the right age band'
      : frame < 190
        ? 'Enter real readings — heart rate and temperature'
        : frame < 335
          ? 'AAP-style range bars update live'
          : 'Out of range? You know before the visit'

  const inputBase: React.CSSProperties = {
    height: 62,
    marginTop: 8,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 16px',
  }

  return (
    <HighlightStage>
      <SfxTrack events={events} />
      <HookHeader eyebrow="Vitals Analyzer" lines={['Know What’s', <span key="nm"><span style={{ color: COLORS.emerald }}>Normal</span></span>]} />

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
          {/* Age band segmented */}
          <div
            style={{
              height: 66,
              borderRadius: 999,
              backgroundColor: COLORS.secondary,
              padding: 6,
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
            }}
          >
            {['Infant', 'Child', 'Adolescent'].map((band) => {
              const active = band === 'Adolescent'
              return (
                <div
                  key={band}
                  style={{
                    borderRadius: 999,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: active ? COLORS.white : 'transparent',
                    boxShadow: active ? '0 4px 12px rgba(17,24,39,0.10)' : 'none',
                    fontFamily: FONTS.sans,
                    fontSize: 21,
                    fontWeight: 800,
                    color: active ? COLORS.ink : COLORS.muted,
                  }}
                >
                  {band}
                </div>
              )
            })}
          </div>
          <div style={{ marginTop: 10, textAlign: 'center', fontFamily: FONTS.sans, fontSize: 18, fontWeight: 600, color: COLORS.muted }}>
            13–18 · AAP-style typical ranges for learning
          </div>

          {/* Typical stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginTop: 18 }}>
            {[
              { value: '72', unit: 'bpm', label: 'Resting heart', range: '60–100 bpm' },
              { value: '16', unit: '/min', label: 'Breathing', range: '12–20 /min' },
              { value: '9', unit: 'hrs', label: 'Sleep target', range: '8–10 hrs' },
            ].map((stat) => (
              <div
                key={stat.label}
                style={{
                  borderRadius: 26,
                  backgroundColor: COLORS.ivory,
                  border: `1.5px solid ${COLORS.border}`,
                  padding: '16px 8px',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                <span style={{ fontFamily: FONTS.sans, fontSize: 46, fontWeight: 800, letterSpacing: '-0.04em', color: COLORS.emerald, lineHeight: 1 }}>
                  {stat.value}
                  <span style={{ fontSize: 19, fontWeight: 700, marginLeft: 4, color: COLORS.muted }}>{stat.unit}</span>
                </span>
                <span style={{ fontFamily: FONTS.sans, fontSize: 18, fontWeight: 800, color: COLORS.ink }}>{stat.label}</span>
                <span style={{ fontFamily: FONTS.mono, fontSize: 13.5, fontWeight: 700, color: COLORS.muted }}>{stat.range}</span>
              </div>
            ))}
          </div>

          {/* Current reading box */}
          <div
            style={{
              marginTop: 20,
              borderRadius: 32,
              backgroundColor: COLORS.ivory,
              border: `1.5px solid ${COLORS.border}`,
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontFamily: FONTS.sans, fontSize: 27, fontWeight: 800, letterSpacing: '-0.02em', color: COLORS.ink }}>
                  My Current Reading
                </div>
                <div style={{ fontFamily: FONTS.sans, fontSize: 16.5, fontWeight: 600, color: COLORS.muted, marginTop: 2 }}>
                  Enter real numbers to compare with the Adolescent range.
                </div>
              </div>
              <div
                style={{
                  display: 'flex',
                  padding: 4,
                  borderRadius: 999,
                  backgroundColor: COLORS.secondary,
                  fontFamily: FONTS.mono,
                  fontSize: 16,
                  fontWeight: 800,
                }}
              >
                <span style={{ padding: '6px 12px', borderRadius: 999, backgroundColor: COLORS.white, color: COLORS.ink }}>°F</span>
                <span style={{ padding: '6px 12px', borderRadius: 999, color: COLORS.muted }}>°C</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 14 }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontFamily: FONTS.mono, fontSize: 13.5, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: COLORS.muted }}>
                  Heart rate
                </span>
                <div
                  style={{
                    ...inputBase,
                    border: `2.5px solid ${hrFocus ? COLORS.emerald : COLORS.border}`,
                    boxShadow: hrFocus ? '0 0 0 5px rgba(5,150,105,0.12)' : 'none',
                  }}
                >
                  <span style={{ fontFamily: FONTS.sans, fontSize: 29, fontWeight: 800, color: hrText ? COLORS.ink : 'rgba(91,97,112,0.5)' }}>
                    {hrText || '76'}
                  </span>
                  <span style={{ fontFamily: FONTS.mono, fontSize: 15, fontWeight: 800, color: COLORS.muted }}>bpm</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontFamily: FONTS.mono, fontSize: 13.5, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: COLORS.muted }}>
                  Temperature
                </span>
                <div
                  style={{
                    ...inputBase,
                    border: `2.5px solid ${tempFocus ? COLORS.red : COLORS.border}`,
                    boxShadow: tempFocus ? '0 0 0 5px rgba(220,38,38,0.10)' : 'none',
                  }}
                >
                  <span style={{ fontFamily: FONTS.sans, fontSize: 29, fontWeight: 800, color: tempText ? COLORS.ink : 'rgba(91,97,112,0.5)' }}>
                    {tempText || '100.8'}
                  </span>
                  <span style={{ fontFamily: FONTS.mono, fontSize: 15, fontWeight: 800, color: COLORS.muted }}>°F</span>
                </div>
              </div>
            </div>

            {/* Animated range bars */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24, marginTop: 26 }}>
              <ReadingBar
                label="Heart rate"
                typical="Typical 60–100 bpm"
                badge="Yours 76 bpm · in range"
                badgeBg="rgba(5,150,105,0.12)"
                badgeColor={COLORS.emeraldDeep}
                zoneLeft={23.7}
                zoneWidth={52.6}
                markerPct={44.7}
                markerColor={COLORS.emerald}
                zoneAt={238}
                markerAt={282}
                icon={<Activity size={22} color={COLORS.emerald} strokeWidth={2.6} />}
              />
              <ReadingBar
                label="Temperature"
                typical="Normal 97.0–100.3°F · Fever ≥ 100.4°F"
                badge="Yours 100.8°F · fever"
                badgeBg="rgba(220,38,38,0.12)"
                badgeColor={COLORS.red}
                zoneLeft={18.5}
                zoneWidth={61.1}
                markerPct={88.9}
                markerColor={COLORS.red}
                feverZone
                zoneAt={252}
                markerAt={300}
                icon={<Thermometer size={22} color={COLORS.red} strokeWidth={2.6} />}
              />
            </div>
          </div>

          {/* Out-of-range alert */}
          {frame >= 335 ? (
            <div
              style={{
                marginTop: 18,
                padding: '16px 20px',
                borderRadius: 24,
                backgroundColor: COLORS.redSoft,
                border: `1.5px solid rgba(220,38,38,0.35)`,
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                transform: `translateY(${interpolate(alertIn, [0, 1], [24, 0])}px) scale(${interpolate(alertIn, [0, 1], [0.96, 1])})`,
                opacity: interpolate(alertIn, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
              }}
            >
              <span style={{ fontFamily: FONTS.mono, fontSize: 13.5, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: COLORS.red }}>
                Out-of-range reading
              </span>
              <span style={{ fontFamily: FONTS.sans, fontSize: 20, fontWeight: 700, lineHeight: 1.3, color: '#450A0A' }}>
                Temperature 100.8°F (38.2°C) is a fever. Recheck and mention it at check-in.
              </span>
            </div>
          ) : null}
        </div>

        <AnimatedCursor
          color={COLORS.emerald}
          visibleFrom={36}
          hideAt={410}
          path={[
            { at: 36, x: 940, y: 470 },
            { at: 98, x: 253, y: 448 },
            { at: 160, x: 253, y: 448 },
            { at: 182, x: 667, y: 448 },
            { at: 240, x: 667, y: 448 },
            { at: 300, x: 800, y: 560 },
          ]}
          taps={[{ at: 106 }, { at: 190 }]}
        />
      </div>

      <CaptionStrip text={caption} />
      <SiteFooter />
      <BrandEndCard at={500} tag="Vitals Analyzer" title="One number is never the whole picture." />
    </HighlightStage>
  )
}
