import React from 'react'
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { HeartPulse, Lock, ShieldCheck, Sparkles } from 'lucide-react'
import { APPLE_SPRING, COLORS, FONTS } from '../../theme'
import { EcgWaveform } from '../../components/MotionKit'
import { HookHeader, SfxTrack, type SfxEvent } from '../../components/LaunchKit'
import { IvoryStage, SwapCaption } from './shared'

const FOUNDER_SFX: SfxEvent[] = [
  { at: 2, sound: 'whoosh', volume: 0.5 },
  { at: 56, sound: 'pop', volume: 0.6 },
  { at: 150, sound: 'pop' },
  { at: 172, sound: 'pop' },
  { at: 194, sound: 'pop' },
]

const CLARITY = [
  { title: 'Free', sub: 'Free in any browser.', Icon: Sparkles },
  { title: 'Local-first', sub: 'Your data stays on your device.', Icon: ShieldCheck },
  { title: 'No login', sub: 'Guest Mode first. No account.', Icon: Lock },
]

/**
 * ACT 5 — 50-62s. Human founder beat, then the three clarity cards:
 * free, local-first, no login.
 */
export const Act5Founder: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const founderIn = spring({ frame: frame - 56, fps, config: APPLE_SPRING })
  const noteIn = spring({ frame: frame - 215, fps, config: APPLE_SPRING })

  let caption = 'Founded by a 16-year-old future pediatrician.'
  let capAt = 0
  if (frame >= 480) {
    caption = 'No account. No download. Just a calmer visit.'
    capAt = 480
  } else if (frame >= 230) {
    caption = 'Free in any browser. Local-first. No login.'
    capAt = 230
  }

  return (
    <IvoryStage>
      <SfxTrack events={FOUNDER_SFX} />
      <HookHeader
        eyebrow="The founder story"
        lines={[
          'Founded by a',
          <span key="age" style={{ color: COLORS.emerald }}>
            16-year-old
          </span>,
          'future pediatrician.',
        ]}
      />

      <div
        style={{
          position: 'absolute',
          top: 500,
          left: 70,
          width: 940,
          height: 900,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 22,
        }}
      >
        {/* Founder statement card */}
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            borderRadius: 38,
            backgroundColor: COLORS.ink,
            padding: '28px 30px',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            boxShadow: '0 30px 70px rgba(17,24,39,0.22)',
            transform: `translateY(${interpolate(founderIn, [0, 1], [70, 0])}px) scale(${interpolate(founderIn, [0, 1], [0.94, 1])})`,
            opacity: interpolate(founderIn, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: -140,
              right: -120,
              width: 440,
              height: 440,
              borderRadius: 999,
              background: 'radial-gradient(circle, rgba(5,150,105,0.4) 0%, rgba(5,150,105,0) 70%)',
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                width: 46,
                height: 46,
                borderRadius: 16,
                backgroundColor: COLORS.emerald,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <HeartPulse size={26} color={COLORS.ivory} />
            </span>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 13.5,
                fontWeight: 800,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: COLORS.emeraldLight,
              }}
            >
              Why PediTalk exists
            </span>
          </div>
          <div
            style={{
              fontFamily: FONTS.sans,
              fontSize: 40,
              fontWeight: 800,
              letterSpacing: '-0.035em',
              lineHeight: 1.1,
              color: COLORS.ivory,
            }}
          >
            Every family deserves a calm, prepared walk into the visit.
          </div>
          <div style={{ marginTop: 4 }}>
            <EcgWaveform startFrame={80} duration={100} color={COLORS.emeraldLight} width={800} height={66} strokeWidth={5} />
          </div>
        </div>

        {/* Free · Local-first · No login */}
        <div style={{ display: 'flex', gap: 14 }}>
          {CLARITY.map(({ title, sub, Icon }, i) => {
            const pop = spring({ frame: frame - (140 + i * 20), fps, config: APPLE_SPRING })
            return (
              <div
                key={title}
                style={{
                  flex: 1,
                  padding: '22px 14px',
                  borderRadius: 26,
                  backgroundColor: COLORS.white,
                  border: `2px solid ${COLORS.border}`,
                  boxShadow: '0 16px 36px rgba(17,24,39,0.08)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 10,
                  opacity: interpolate(pop, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
                  transform: `translateY(${interpolate(pop, [0, 1], [30, 0])}px) scale(${interpolate(pop, [0, 1], [0.94, 1])})`,
                }}
              >
                <span
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 18,
                    backgroundColor: COLORS.emeraldSoft,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={27} color={COLORS.emerald} strokeWidth={2.4} />
                </span>
                <span style={{ fontFamily: FONTS.sans, fontSize: 27, fontWeight: 800, letterSpacing: '-0.03em', color: COLORS.ink }}>
                  {title}
                </span>
                <span style={{ fontFamily: FONTS.sans, fontSize: 16.5, fontWeight: 600, lineHeight: 1.3, color: COLORS.muted }}>
                  {sub}
                </span>
              </div>
            )
          })}
        </div>

        <div
          style={{
            textAlign: 'center',
            fontFamily: FONTS.mono,
            fontSize: 15,
            fontWeight: 800,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: COLORS.muted,
            opacity: interpolate(noteIn, [0, 0.5], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `translateY(${interpolate(noteIn, [0, 1], [14, 0])}px)`,
          }}
        >
          Built for parents, teens, and future pediatricians
        </div>
      </div>

      <SwapCaption text={caption} at={capAt} />
    </IvoryStage>
  )
}
