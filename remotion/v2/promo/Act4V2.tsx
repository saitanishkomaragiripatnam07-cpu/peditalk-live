import React from 'react'
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { Camera, Check, Clock, FileJson, Printer, Stethoscope, Users, WalletCards } from 'lucide-react'
import { APPLE_SPRING, COLORS, FONTS } from '../../theme'
import { CheckIcon } from '../../components/MotionKit'
import { HookHeader, SfxTrack, type SfxEvent } from '../../components/LaunchKit'
import { IvoryStage, PanelMedia, SwapCaption, CAPTURES, card } from './shared'

const V2_SFX: SfxEvent[] = [
  { at: 2, sound: 'whoosh', volume: 0.5 },
  { at: 16, sound: 'pop' },
  { at: 290, sound: 'whoosh', volume: 0.45 },
  { at: 306, sound: 'pop' },
  { at: 400, sound: 'click' },
  { at: 580, sound: 'whoosh', volume: 0.45 },
  { at: 596, sound: 'pop' },
]

const HANDOFF_END = 290
const VAULT_END = 580

const pad2 = (n: number) => String(n).padStart(2, '0')

const enterStyle = (enter: number): React.CSSProperties => ({
  transform: `translateY(${interpolate(enter, [0, 1], [90, 0])}px) scale(${interpolate(enter, [0, 1], [0.94, 1])})`,
  opacity: interpolate(enter, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
})

/* ------------------------- A. Expiring SBAR handoff ------------------------- */
const SBAR = [
  ['S', 'Situation', '4-year-old with fever, sore throat, and cough for 2 days.'],
  ['B', 'Background', 'Allergy: Penicillin. Temp 101.2°F. Ibuprofen 100 mg at 2 PM.'],
  ['A', 'Assessment', 'Patient-reported concerns. No trouble breathing. No diagnosis made.'],
  ['R', 'Request', '1) Virus or strep — do we need a swab? 2) When should we return?'],
]

const HandoffCard: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig()
  const enter = spring({ frame: f, fps, config: APPLE_SPRING })
  const left = Math.max(0, 2 * 3600 + 41 * 60 + 12 - Math.floor(f / fps))
  const cd = `${Math.floor(left / 3600)}h ${pad2(Math.floor((left % 3600) / 60))}m ${pad2(left % 60)}s`

  return (
    <div style={{ ...card, height: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column', ...enterStyle(enter) }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 24px',
          backgroundColor: COLORS.ink,
          color: COLORS.ivory,
          fontFamily: FONTS.mono,
          fontSize: 14.5,
          fontWeight: 800,
          flexShrink: 0,
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
          <Clock size={19} color="#FCD34D" />
          Link expires in {cd}
        </span>
        <span style={{ opacity: 0.72, letterSpacing: '0.1em', fontSize: 12.5 }}>READ-ONLY HANDOFF</span>
      </div>

      <div style={{ padding: '18px 22px 20px', display: 'flex', flexDirection: 'column', gap: 12, flex: 1, minHeight: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                width: 46,
                height: 46,
                borderRadius: 15,
                backgroundColor: COLORS.emerald,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Stethoscope size={25} color={COLORS.ivory} />
            </span>
            <div>
              <div style={{ fontFamily: FONTS.mono, fontSize: 11.5, fontWeight: 800, letterSpacing: '0.14em', color: COLORS.emeraldDeep }}>
                PEDITALK CLINIC HANDOFF
              </div>
              <div style={{ fontFamily: FONTS.sans, fontSize: 27, fontWeight: 800, letterSpacing: '-0.03em', color: COLORS.ink }}>
                Diya Patel · Age 4 · 34 lbs
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexShrink: 0 }}>
            <span
              style={{
                padding: '7px 12px',
                borderRadius: 999,
                backgroundColor: COLORS.ink,
                color: COLORS.ivory,
                fontFamily: FONTS.mono,
                fontSize: 13.5,
                fontWeight: 800,
              }}
            >
              EN
            </span>
            <span
              style={{
                padding: '7px 12px',
                borderRadius: 999,
                backgroundColor: COLORS.secondary,
                color: COLORS.ink,
                fontFamily: FONTS.mono,
                fontSize: 13.5,
                fontWeight: 800,
              }}
            >
              ES
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '7px 13px',
                borderRadius: 999,
                backgroundColor: COLORS.emerald,
                color: COLORS.ivory,
                fontFamily: FONTS.sans,
                fontSize: 14.5,
                fontWeight: 800,
              }}
            >
              <Check size={15} color={COLORS.ivory} strokeWidth={3.2} />
              Copy SBAR
            </span>
          </div>
        </div>

        <div
          style={{
            padding: '10px 14px',
            borderRadius: 15,
            backgroundColor: COLORS.amberSoft,
            border: '2px solid rgba(217,119,6,0.45)',
            fontFamily: FONTS.sans,
            fontSize: 14.5,
            fontWeight: 700,
            lineHeight: 1.28,
            color: '#78350F',
          }}
        >
          Patient-supplied summary · not the legal medical record · Emergencies = 911.
        </div>

        <div style={{ fontFamily: FONTS.mono, fontSize: 11.5, fontWeight: 800, letterSpacing: '0.14em', color: COLORS.emeraldDeep }}>
          SBAR HANDOFF
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {SBAR.map(([key, label, text]) => (
            <div
              key={key}
              style={{
                display: 'flex',
                gap: 11,
                padding: '9px 12px',
                borderRadius: 15,
                backgroundColor: COLORS.ivory,
                border: `1.5px solid ${COLORS.border}`,
              }}
            >
              <span
                style={{
                  width: 28,
                  height: 28,
                  flexShrink: 0,
                  borderRadius: 9,
                  backgroundColor: COLORS.emerald,
                  color: COLORS.ivory,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONTS.mono,
                  fontSize: 15,
                  fontWeight: 800,
                }}
              >
                {key}
              </span>
              <div>
                <div style={{ fontFamily: FONTS.mono, fontSize: 9.5, fontWeight: 800, letterSpacing: '0.12em', color: COLORS.muted }}>
                  {label.toUpperCase()}
                </div>
                <div style={{ fontFamily: FONTS.sans, fontSize: 15.5, fontWeight: 700, lineHeight: 1.26, color: COLORS.ink }}>
                  {text}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 13px',
              borderRadius: 999,
              backgroundColor: COLORS.ivory,
              border: `1.5px solid ${COLORS.border}`,
              fontFamily: FONTS.sans,
              fontSize: 14.5,
              fontWeight: 800,
              color: COLORS.ink,
            }}
          >
            <Printer size={15} color={COLORS.emerald} />
            Clean 1–2 page print
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 13px',
              borderRadius: 999,
              backgroundColor: COLORS.ivory,
              border: `1.5px solid ${COLORS.border}`,
              fontFamily: FONTS.sans,
              fontSize: 14.5,
              fontWeight: 800,
              color: COLORS.ink,
            }}
          >
            <FileJson size={15} color={COLORS.emerald} />
            JSON FHIR-style bundle
          </span>
          <span
            style={{
              padding: '8px 13px',
              borderRadius: 999,
              backgroundColor: COLORS.ink,
              color: COLORS.ivory,
              fontFamily: FONTS.sans,
              fontSize: 14.5,
              fontWeight: 800,
            }}
          >
            No staff login · Family can end share
          </span>
        </div>

        {/* Wallet strip (optional real capture slot) */}
        <div style={{ marginTop: 'auto', height: 62, borderRadius: 20, overflow: 'hidden' }}>
          <PanelMedia
            src={CAPTURES.wallet}
            radius={20}
            fallback={
              <div
                style={{
                  height: '100%',
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 16px',
                  backgroundColor: COLORS.ivory,
                  border: `2px solid ${COLORS.border}`,
                  borderRadius: 20,
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
                  <WalletCards size={21} color={COLORS.emerald} />
                  <span style={{ fontFamily: FONTS.sans, fontSize: 18, fontWeight: 800, color: COLORS.ink }}>
                    Saved Passes · Wallet
                  </span>
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      padding: '6px 11px',
                      borderRadius: 999,
                      backgroundColor: COLORS.white,
                      border: `1.5px solid ${COLORS.border}`,
                      fontFamily: FONTS.sans,
                      fontSize: 13.5,
                      fontWeight: 800,
                      color: COLORS.ink,
                    }}
                  >
                    Diya · Moderate
                  </span>
                  <span
                    style={{
                      padding: '6px 11px',
                      borderRadius: 999,
                      backgroundColor: COLORS.white,
                      border: `1.5px solid ${COLORS.border}`,
                      fontFamily: FONTS.sans,
                      fontSize: 13.5,
                      fontWeight: 800,
                      color: COLORS.ink,
                    }}
                  >
                    Maya · Moderate
                  </span>
                  <span
                    style={{
                      padding: '6px 11px',
                      borderRadius: 999,
                      backgroundColor: COLORS.ink,
                      color: COLORS.ivory,
                      fontFamily: FONTS.mono,
                      fontSize: 12,
                      fontWeight: 800,
                    }}
                  >
                    WALLET PASS
                  </span>
                </span>
              </div>
            }
          />
        </div>
      </div>
    </div>
  )
}

/* ---------------------------- B. Photo Visit Vault ---------------------------- */
const PHOTOS = [
  { label: 'Throat', time: 'Mon · 8:12 AM', pin: 'Throat', bg: 'linear-gradient(150deg, #FCA5A5 0%, #F87171 100%)', ring: '#B91C1C' },
  { label: 'Rash — arm', time: 'Tue · 3:04 PM', pin: 'Arm', bg: 'linear-gradient(150deg, #FDBA74 0%, #FB923C 100%)', ring: '#C2410C' },
  { label: 'Injury site', time: 'Wed · 6:40 PM', pin: 'Ankle', bg: 'linear-gradient(150deg, #93C5FD 0%, #60A5FA 100%)', ring: '#1D4ED8' },
]

const VaultCard: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig()
  const enter = spring({ frame: f, fps, config: APPLE_SPRING })
  const shared = f >= 110

  return (
    <div style={{ ...card, height: '100%', padding: 28, display: 'flex', flexDirection: 'column', ...enterStyle(enter) }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 11 }}>
          <span
            style={{
              width: 46,
              height: 46,
              borderRadius: 15,
              backgroundColor: 'rgba(5,150,105,0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Camera size={25} color={COLORS.emerald} />
          </span>
          <span style={{ fontFamily: FONTS.sans, fontSize: 29, fontWeight: 800, letterSpacing: '-0.03em', color: COLORS.ink }}>
            Photo Visit Vault
          </span>
        </span>
        <span
          style={{
            padding: '9px 16px',
            borderRadius: 999,
            backgroundColor: COLORS.ink,
            color: COLORS.ivory,
            fontFamily: FONTS.mono,
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: '0.08em',
          }}
        >
          LOCAL ONLY · 3/3
        </span>
      </div>

      <div style={{ marginTop: 10, fontFamily: FONTS.sans, fontSize: 18, fontWeight: 600, color: COLORS.muted }}>
        Up to 3 timestamped photos with body-pin labels.
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginTop: 20 }}>
        {PHOTOS.map((photo, i) => {
          const pop = spring({ frame: f - (14 + i * 12), fps, config: APPLE_SPRING })
          const on = shared && i === 0
          return (
            <div
              key={photo.label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                opacity: interpolate(pop, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
                transform: `translateY(${interpolate(pop, [0, 1], [26, 0])}px)`,
              }}
            >
              <div
                style={{
                  position: 'relative',
                  height: 246,
                  borderRadius: 22,
                  background: photo.bg,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    inset: '20% 22%',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle at 40% 35%, rgba(255,255,255,0.6), rgba(255,255,255,0.06) 70%)',
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '46%',
                    width: 26,
                    height: 26,
                    borderRadius: 999,
                    backgroundColor: COLORS.white,
                    border: `6px solid ${on ? COLORS.emerald : COLORS.red}`,
                    transform: 'translate(-50%, -50%)',
                    boxShadow: '0 5px 12px rgba(0,0,0,0.22)',
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    left: 10,
                    bottom: 10,
                    padding: '5px 10px',
                    borderRadius: 999,
                    backgroundColor: COLORS.white,
                    fontFamily: FONTS.mono,
                    fontSize: 12.5,
                    fontWeight: 800,
                    color: COLORS.ink,
                  }}
                >
                  {photo.pin}
                </span>
              </div>
              <div style={{ fontFamily: FONTS.sans, fontSize: 19, fontWeight: 800, color: COLORS.ink }}>{photo.label}</div>
              <div style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 700, color: COLORS.muted }}>{photo.time}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 6,
                    backgroundColor: on ? COLORS.emerald : COLORS.white,
                    border: `2px solid ${on ? COLORS.emerald : COLORS.border}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {on ? <CheckIcon size={13} color={COLORS.ivory} strokeWidth={3.6} /> : null}
                </span>
                <span style={{ fontFamily: FONTS.sans, fontSize: 14, fontWeight: 700, color: COLORS.ink }}>
                  Share in handoff
                </span>
              </div>
            </div>
          )
        })}
      </div>

      <div
        style={{
          marginTop: 'auto',
          padding: '18px 20px',
          borderRadius: 22,
          backgroundColor: COLORS.ivory,
          border: `2px solid ${COLORS.border}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <span style={{ fontFamily: FONTS.sans, fontSize: 20, fontWeight: 800, color: COLORS.ink }}>
          Photos stay in this browser.
        </span>
        <span style={{ fontFamily: FONTS.sans, fontSize: 16.5, fontWeight: 600, lineHeight: 1.35, color: COLORS.muted }}>
          A photo enters a handoff only when you mark “Share in handoff” and turn on photo sharing. Photos are downscaled
          and kept on this device.
        </span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['Local only', 'Max 3 per pass', 'Opt-in to share'].map((t) => (
            <span
              key={t}
              style={{
                padding: '7px 13px',
                borderRadius: 999,
                backgroundColor: COLORS.emeraldSoft,
                color: COLORS.emeraldDeep,
                fontFamily: FONTS.mono,
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: '0.06em',
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------ C. Co-Parent Diff ------------------------------ */
const DIFF_ROWS = [
  ['Urgency', 'Low · 2/10', 'Moderate · 5/10'],
  ['Concerns', 'Fever', 'Fever · Sore throat · Ear pain'],
  ['Temperature', '99.1°F', '101.2°F'],
  ['Priority question', '“How long is too long?”', '“Is this more likely a virus or strep?”'],
]

const DiffCard: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig()
  const enter = spring({ frame: f, fps, config: APPLE_SPRING })

  return (
    <div style={{ ...card, height: '100%', padding: 28, display: 'flex', flexDirection: 'column', ...enterStyle(enter) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
        <span
          style={{
            width: 46,
            height: 46,
            borderRadius: 15,
            backgroundColor: 'rgba(249,115,22,0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Users size={25} color={COLORS.coral} />
        </span>
        <span style={{ fontFamily: FONTS.sans, fontSize: 29, fontWeight: 800, letterSpacing: '-0.03em', color: COLORS.ink }}>
          What changed since last visit
        </span>
      </div>
      <div
        style={{
          marginTop: 10,
          fontFamily: FONTS.mono,
          fontSize: 13,
          fontWeight: 800,
          letterSpacing: '0.14em',
          color: COLORS.coral,
        }}
      >
        CO-PARENT DIFF · 4 CHANGES
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 20 }}>
        {DIFF_ROWS.map(([label, before, after], i) => {
          const pop = spring({ frame: f - (24 + i * 14), fps, config: APPLE_SPRING })
          return (
            <div
              key={label}
              style={{
                padding: '15px 20px',
                borderRadius: 20,
                backgroundColor: COLORS.ivory,
                border: `2px solid ${COLORS.border}`,
                opacity: interpolate(pop, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
                transform: `translateY(${interpolate(pop, [0, 1], [24, 0])}px)`,
              }}
            >
              <div style={{ fontFamily: FONTS.mono, fontSize: 11.5, fontWeight: 800, letterSpacing: '0.12em', color: COLORS.muted }}>
                {label.toUpperCase()}
              </div>
              <div
                style={{
                  fontFamily: FONTS.sans,
                  fontSize: 19,
                  fontWeight: 600,
                  color: COLORS.muted,
                  textDecoration: 'line-through',
                  marginTop: 2,
                }}
              >
                {before}
              </div>
              <div style={{ fontFamily: FONTS.sans, fontSize: 23, fontWeight: 800, letterSpacing: '-0.02em', color: COLORS.ink }}>
                <span style={{ color: COLORS.emerald, marginRight: 8 }}>→</span>
                {after}
              </div>
            </div>
          )
        })}
      </div>

      <div
        style={{
          marginTop: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '14px 18px',
          borderRadius: 20,
          backgroundColor: COLORS.emeraldSoft,
          border: '2px solid rgba(5,150,105,0.28)',
          fontFamily: FONTS.sans,
          fontSize: 16.5,
          fontWeight: 700,
          lineHeight: 1.3,
          color: COLORS.ink,
        }}
      >
        Compares this pass with the last saved pass for the same child — no digging through old notes.
      </div>
    </div>
  )
}

/**
 * ACT 4 — 36-50s. Three V2 highlights, one clean card each: expiring SBAR
 * handoff link, Photo Visit Vault, and Co-Parent Diff.
 */
export const Act4V2: React.FC = () => {
  const frame = useCurrentFrame()

  let caption = 'Send a clinic handoff link. No staff login.'
  let capAt = 0
  if (frame >= 710) {
    caption = 'Urgency, symptoms, temperature, priority question.'
    capAt = 710
  } else if (frame >= VAULT_END) {
    caption = 'See exactly what changed since last visit.'
    capAt = VAULT_END
  } else if (frame >= 430) {
    caption = 'Photos stay local — share one only when you choose.'
    capAt = 430
  } else if (frame >= HANDOFF_END) {
    caption = 'Keep up to 3 timestamped photos with body-pin labels.'
    capAt = HANDOFF_END
  } else if (frame >= 140) {
    caption = 'It expires in 2–4 hours. The family can end it.'
    capAt = 140
  }

  return (
    <IvoryStage>
      <SfxTrack events={V2_SFX} />
      <HookHeader
        eyebrow="New in V2"
        lines={['Handoff. Vault.', <span key="d">Co-Parent <span style={{ color: COLORS.emerald }}>Diff.</span></span>]}
      />
      <div style={{ position: 'absolute', top: 430, left: 80, width: 920, height: 1000 }}>
        {frame < HANDOFF_END && (
          <PanelMedia src={CAPTURES.handoff} radius={34} fallback={<HandoffCard f={frame} />} />
        )}
        {frame >= HANDOFF_END && frame < VAULT_END && (
          <PanelMedia src={CAPTURES.photoVault} radius={34} fallback={<VaultCard f={frame - HANDOFF_END} />} />
        )}
        {frame >= VAULT_END && (
          <PanelMedia src={CAPTURES.coParentDiff} radius={34} fallback={<DiffCard f={frame - VAULT_END} />} />
        )}
      </div>
      <SwapCaption text={caption} at={capAt} />
    </IvoryStage>
  )
}
