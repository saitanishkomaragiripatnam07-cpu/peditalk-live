import React from 'react'
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { Columns2, Pill, ShieldAlert, UserRound } from 'lucide-react'
import { APPLE_SPRING, COLORS, FONTS } from '../../theme'
import { CrispQrSvg } from '../../components/MotionKit'
import { BrandLogoMark } from '../../components/BrandLogo'
import { AnimatedCursor, HookHeader, SfxTrack, type SfxEvent } from '../../components/LaunchKit'
import { IvoryStage, PanelMedia, SwapCaption, CAPTURES, card } from './shared'

const EXAM_SFX: SfxEvent[] = [
  { at: 2, sound: 'whoosh', volume: 0.5 },
  { at: 110, sound: 'click' },
  { at: 114, sound: 'pop' },
  { at: 330, sound: 'whoosh', volume: 0.6 },
  { at: 336, sound: 'pop' },
  { at: 650, sound: 'pop', volume: 0.6 },
]

const EXAM_AT = 110
const PRINT_AT = 330
const SCAN_AT = 650

const EXAM_COLS = [
  {
    label: 'English',
    tag: 'EN',
    bg: COLORS.ivory,
    border: COLORS.border,
    es: false,
    rows: [
      ['Presenting concerns', 'Fever · Sore throat · Cough'],
      ['What happened', 'Fever for 2 days. Pulling at the right ear.'],
      ['Duration & pattern', '2 days · Worse at night'],
    ],
    qLabel: 'Priority question',
    question: 'Is this more likely a virus or strep?',
    sLabel: '30-second SBAR script',
    sbar: [
      ['S', '4-year-old with fever and ear pain for 2 days.'],
      ['B', 'Allergy: Penicillin. Temp 101.2°F. Ibuprofen at 2 PM.'],
      ['A', 'Fever, sore throat, cough. No trouble breathing.'],
      ['R', 'Virus or strep — need a swab? When to return?'],
    ],
  },
  {
    label: 'Español',
    tag: 'ES',
    bg: COLORS.emeraldSoft,
    border: 'rgba(5,150,105,0.3)',
    es: true,
    rows: [
      ['Motivos de consulta', 'Fiebre · Dolor de garganta · Tos'],
      ['Qué ocurrió', 'Fiebre por 2 días. Se tira del oído derecho.'],
      ['Duración y patrón', '2 días · Peor en la noche'],
    ],
    qLabel: 'Pregunta prioritaria',
    question: '¿Es más probable un virus o estreptococo?',
    sLabel: 'Guion SBAR de 30 segundos',
    sbar: [
      ['S', 'Niña de 4 años con fiebre y dolor de oído por 2 días.'],
      ['B', 'Alergia: Penicilina. Temp 101.2°F. Ibuprofeno a las 2 PM.'],
      ['A', 'Fiebre, dolor de garganta y tos. Sin dificultad para respirar.'],
      ['R', '¿Virus o estreptococo? ¿Necesita hisopado? ¿Cuándo volver?'],
    ],
  },
]

/** Green wallet-style pass shown right before the exam toggle is tapped. */
const MiniPassPreview: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig()
  const pulse = interpolate(frame, [50, 110], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const chip: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '8px 14px',
    borderRadius: 999,
    backgroundColor: 'rgba(250,248,245,0.16)',
    color: COLORS.ivory,
    fontFamily: FONTS.sans,
    fontSize: 15,
    fontWeight: 800,
  }
  return (
    <div style={{ ...card, overflow: 'hidden', position: 'absolute', inset: 0, height: 'fit-content' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          padding: '14px 24px',
          backgroundColor: COLORS.amberBright,
          color: COLORS.ink,
          fontFamily: FONTS.mono,
          fontSize: 15,
          fontWeight: 800,
          letterSpacing: '0.12em',
        }}
      >
        <span>● MODERATE URGENCY · 5/10</span>
        <span>PT-4M8Q</span>
      </div>
      <div
        style={{
          background: `linear-gradient(160deg, ${COLORS.emerald} 0%, ${COLORS.emeraldDeep} 100%)`,
          color: COLORS.ivory,
          padding: '22px 24px 26px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BrandLogoMark size={34} />
            <span style={{ fontFamily: FONTS.sans, fontSize: 24, fontWeight: 800 }}>PediTalk Pass</span>
          </div>
          <span style={{ fontFamily: FONTS.mono, fontSize: 15, fontWeight: 800, opacity: 0.85 }}>EN | ES</span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <span style={chip}>Plain English</span>
          <span
            style={{
              ...chip,
              backgroundColor: COLORS.coral,
              color: COLORS.ink,
              boxShadow: `0 0 0 ${pulse * 7}px rgba(249,115,22,${0.4 * (1 - pulse)})`,
            }}
          >
            <Columns2 size={16} color={COLORS.ink} />
            Exam-Room EN | ES
          </span>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '14px 16px',
            borderRadius: 20,
            backgroundColor: 'rgba(250,248,245,0.16)',
          }}
        >
          <span
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              backgroundColor: 'rgba(250,248,245,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <UserRound size={21} color={COLORS.ivory} />
          </span>
          <div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 22, fontWeight: 800 }}>Diya Patel · Age 4 · 34 lbs</div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 15, fontWeight: 600, opacity: 0.85 }}>Child</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['Fever', 'Sore throat', 'Cough'].map((c) => (
            <span
              key={c}
              style={{
                padding: '7px 12px',
                borderRadius: 10,
                backgroundColor: 'rgba(250,248,245,0.2)',
                fontFamily: FONTS.sans,
                fontSize: 16,
                fontWeight: 800,
              }}
            >
              {c}
            </span>
          ))}
        </div>
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 18,
            backgroundColor: COLORS.coral,
            color: COLORS.ink,
            fontFamily: FONTS.sans,
            fontSize: 20,
            fontWeight: 800,
            transform: `scale(${interpolate(spring({ frame: frame - 4, fps, config: APPLE_SPRING }), [0, 1], [0.96, 1])})`,
          }}
        >
          “Is this more likely a virus or strep?”
        </div>
      </div>
    </div>
  )
}

const ExamSplitPanel: React.FC<{ enter: number }> = ({ enter }) => (
  <div
    style={{
      ...card,
      flex: 1,
      minHeight: 0,
      padding: '16px 18px 18px',
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
      transform: `translateY(${interpolate(enter, [0, 1], [80, 0])}px) scale(${interpolate(enter, [0, 1], [0.95, 1])})`,
      opacity: interpolate(enter, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
    }}
  >
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        fontFamily: FONTS.mono,
        fontSize: 13,
        fontWeight: 800,
        letterSpacing: '0.18em',
        textTransform: 'uppercase',
        color: COLORS.emeraldDeep,
      }}
    >
      <Columns2 size={16} color={COLORS.emerald} />
      Exam-Room Mode · English | Español
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, flex: 1, minHeight: 0 }}>
      {EXAM_COLS.map((col) => (
        <div
          key={col.label}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 9,
            padding: 14,
            borderRadius: 22,
            backgroundColor: col.bg,
            border: `2px solid ${col.border}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 12.5,
                fontWeight: 800,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: col.es ? COLORS.emeraldDeep : COLORS.muted,
              }}
            >
              {col.label}
            </span>
            <span
              style={{
                padding: '3px 9px',
                borderRadius: 999,
                backgroundColor: col.es ? COLORS.emerald : COLORS.ink,
                color: COLORS.ivory,
                fontFamily: FONTS.mono,
                fontSize: 11,
                fontWeight: 800,
              }}
            >
              {col.tag}
            </span>
          </div>
          {col.rows.map(([label, text]) => (
            <div key={label}>
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 9.5,
                  fontWeight: 800,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: COLORS.muted,
                }}
              >
                {label}
              </div>
              <div style={{ fontFamily: FONTS.sans, fontSize: 17.5, fontWeight: 700, lineHeight: 1.22, color: COLORS.ink }}>
                {text}
              </div>
            </div>
          ))}
          <div style={{ padding: '10px 12px', borderRadius: 14, backgroundColor: COLORS.coral, color: COLORS.ink }}>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 9,
                fontWeight: 800,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
              }}
            >
              {col.qLabel}
            </div>
            <div style={{ fontFamily: FONTS.sans, fontSize: 17, fontWeight: 800, lineHeight: 1.2 }}>{col.question}</div>
          </div>
          <div style={{ marginTop: 'auto' }}>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 9.5,
                fontWeight: 800,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: COLORS.muted,
                marginBottom: 4,
              }}
            >
              {col.sLabel}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {col.sbar.map(([key, text]) => (
                <div
                  key={key}
                  style={{
                    display: 'flex',
                    gap: 7,
                    alignItems: 'flex-start',
                    fontFamily: FONTS.sans,
                    fontSize: 14.5,
                    fontWeight: 600,
                    lineHeight: 1.25,
                    color: COLORS.ink,
                  }}
                >
                  <span
                    style={{
                      width: 20,
                      height: 20,
                      flexShrink: 0,
                      borderRadius: 6,
                      backgroundColor: COLORS.emerald,
                      color: COLORS.ivory,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: FONTS.mono,
                      fontSize: 11,
                      fontWeight: 800,
                    }}
                  >
                    {key}
                  </span>
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
)

const SBAR_LINES = [
  ['S', '4-year-old with fever, sore throat, and cough for 2 days.'],
  ['B', 'Allergy: Penicillin. Temp 101.2°F. Ibuprofen 100 mg at 2 PM. No trouble breathing.'],
  ['A', 'Patient-reported concerns. Fever, sore throat, cough. No diagnosis made.'],
  ['R', '1) Virus or strep — do we need a swab? 2) When should we return?'],
]

const PrintSheet: React.FC<{ frame: number }> = ({ frame }) => {
  const scanP = interpolate(frame, [650, 780], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const scanning = frame >= 640 && frame < 790
  const scanned = frame >= 790
  return (
    <div
      style={{
        ...card,
        height: '100%',
        borderRadius: 26,
        padding: '24px 26px',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: 10,
          borderBottom: `1.5px solid ${COLORS.border}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <BrandLogoMark size={40} />
          <span style={{ fontFamily: FONTS.sans, fontSize: 25, fontWeight: 800, letterSpacing: '-0.02em', color: COLORS.ink }}>
            PediTalk <span style={{ color: COLORS.muted, fontWeight: 700 }}>· Visit Summary</span>
          </span>
        </div>
        <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, color: COLORS.muted, letterSpacing: '0.1em' }}>
          PT-4M8Q · 1 OF 1
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '9px 14px',
          borderRadius: 14,
          backgroundColor: COLORS.amberBright,
          color: COLORS.ink,
          fontFamily: FONTS.mono,
          fontSize: 13,
          fontWeight: 800,
          letterSpacing: '0.1em',
        }}
      >
        <span>● MODERATE URGENCY · 5/10</span>
        <span style={{ opacity: 0.75 }}>PATIENT-REPORTED · NOT A DIAGNOSIS</span>
      </div>

      <div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
          <span style={{ fontFamily: FONTS.sans, fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em', color: COLORS.ink }}>
            Diya Patel
          </span>
          <span style={{ fontFamily: FONTS.sans, fontSize: 18, fontWeight: 600, color: COLORS.muted }}>
            Age 4 · 34 lbs · Child
          </span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 11px',
              borderRadius: 10,
              backgroundColor: COLORS.red,
              color: COLORS.white,
              fontFamily: FONTS.sans,
              fontSize: 14.5,
              fontWeight: 800,
            }}
          >
            <ShieldAlert size={14} color={COLORS.white} />
            Allergy: Penicillin
          </span>
          <span
            style={{
              padding: '6px 11px',
              borderRadius: 10,
              backgroundColor: COLORS.ivory,
              border: `1.5px solid ${COLORS.border}`,
              fontFamily: FONTS.sans,
              fontSize: 14.5,
              fontWeight: 700,
              color: COLORS.ink,
            }}
          >
            Temp 101.2°F
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 11px',
              borderRadius: 10,
              backgroundColor: COLORS.ivory,
              border: `1.5px solid ${COLORS.border}`,
              fontFamily: FONTS.sans,
              fontSize: 14.5,
              fontWeight: 700,
              color: COLORS.ink,
            }}
          >
            <Pill size={14} color={COLORS.emerald} />
            Ibuprofen 100 mg · 2 PM
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 800, letterSpacing: '0.14em', color: COLORS.coral }}>
          PRIORITY QUESTION
        </span>
        <span
          style={{
            padding: '11px 15px',
            borderRadius: 14,
            backgroundColor: COLORS.coral,
            color: COLORS.ink,
            fontFamily: FONTS.sans,
            fontSize: 20,
            fontWeight: 800,
          }}
        >
          “Is this more likely a virus or strep?”
        </span>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 800, letterSpacing: '0.14em', color: COLORS.emeraldDeep }}>
          30-SECOND SBAR
        </span>
        {SBAR_LINES.map(([key, text]) => (
          <div
            key={key}
            style={{
              display: 'flex',
              gap: 10,
              alignItems: 'flex-start',
              padding: '8px 12px',
              borderRadius: 12,
              backgroundColor: COLORS.ivory,
              border: `1.5px solid ${COLORS.border}`,
            }}
          >
            <span
              style={{
                width: 24,
                height: 24,
                flexShrink: 0,
                borderRadius: 8,
                backgroundColor: COLORS.emerald,
                color: COLORS.ivory,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONTS.mono,
                fontSize: 13,
                fontWeight: 800,
              }}
            >
              {key}
            </span>
            <span style={{ fontFamily: FONTS.sans, fontSize: 16.5, fontWeight: 700, lineHeight: 1.28, color: COLORS.ink }}>
              {text}
            </span>
          </div>
        ))}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          padding: '12px 14px',
          borderRadius: 18,
          backgroundColor: COLORS.ivory,
          border: `2px solid ${scanned ? COLORS.emerald : COLORS.border}`,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 116,
            height: 116,
            flexShrink: 0,
            borderRadius: 14,
            overflow: 'hidden',
            backgroundColor: COLORS.white,
            border: `2px solid ${scanned ? COLORS.emerald : COLORS.border}`,
          }}
        >
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CrispQrSvg size={100} bg={COLORS.white} />
          </div>
          {scanning && (
            <div
              style={{
                position: 'absolute',
                left: 6,
                right: 6,
                top: `${scanP * 100}%`,
                height: 4,
                borderRadius: 999,
                backgroundColor: COLORS.emerald,
                boxShadow: `0 0 12px ${COLORS.emerald}`,
              }}
            />
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: '0.12em',
              color: scanned ? COLORS.emeraldDeep : COLORS.muted,
            }}
          >
            {scanned ? 'QR READY · OPENS IN ANY BROWSER' : 'SCAN FOR THE FULL SUMMARY'}
          </span>
          <span style={{ fontFamily: FONTS.sans, fontSize: 21, fontWeight: 800, letterSpacing: '-0.02em', color: COLORS.ink }}>
            mypeditalk.com/handoff/PT-4M8Q
          </span>
          <span style={{ fontFamily: FONTS.sans, fontSize: 15.5, fontWeight: 600, color: COLORS.muted }}>
            Read-only · expires in 2–4 hours · the family can end the share.
          </span>
        </div>
      </div>

      <div style={{ fontFamily: FONTS.sans, fontSize: 12.5, fontWeight: 700, color: COLORS.muted, textAlign: 'center' }}>
        Patient-supplied handoff summary · not the legal medical record · Emergencies = 911
      </div>
    </div>
  )
}

/**
 * ACT 3 — 22-36s. Urgency-bannered pass flips into the split EN/ES exam view,
 * then a 1-page QR printout slides in and gets scanned.
 */
export const Act3Exam: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const examOn = frame >= EXAM_AT
  const showPrint = frame >= PRINT_AT
  const splitIn = spring({ frame: frame - EXAM_AT, fps, config: APPLE_SPRING })
  const printIn = spring({ frame: frame - PRINT_AT, fps, config: { mass: 0.9, stiffness: 140, damping: 18 } })

  let caption = 'English and Español, side by side.'
  let capAt = 0
  if (frame >= SCAN_AT) {
    caption = 'Scan the QR. The clean summary opens in any browser.'
    capAt = SCAN_AT
  } else if (frame >= PRINT_AT) {
    caption = 'Print a crisp 1-page QR sheet for the visit.'
    capAt = PRINT_AT
  } else if (frame >= 0) {
    caption = 'English and Español, side by side.'
  }

  return (
    <IvoryStage>
      <SfxTrack events={EXAM_SFX} />
      <HookHeader
        eyebrow="Exam-Room Mode · Urgency · 1-page print"
        lines={['One pass.', <span key="e">English | <span style={{ color: COLORS.emerald }}>Español</span></span>]}
      />

      <div style={{ position: 'absolute', top: 430, left: 80, width: 920, height: 1000 }}>
        {!examOn && <MiniPassPreview frame={frame} />}

        {examOn && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 18px',
                  borderRadius: 18,
                  backgroundColor: COLORS.amberBright,
                  color: COLORS.ink,
                  fontFamily: FONTS.mono,
                  fontSize: 14,
                  fontWeight: 800,
                  letterSpacing: '0.1em',
                }}
              >
                <span>● MODERATE URGENCY · 5/10</span>
                <span>PT-4M8Q</span>
              </div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '12px 18px',
                  borderRadius: 18,
                  backgroundColor: COLORS.coral,
                  color: COLORS.ink,
                  fontFamily: FONTS.sans,
                  fontSize: 17,
                  fontWeight: 800,
                  whiteSpace: 'nowrap',
                }}
              >
                <Columns2 size={17} color={COLORS.ink} />
                Exam-Room ON
              </span>
            </div>
            <ExamSplitPanel enter={splitIn} />
          </div>
        )}

        {showPrint && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: `translateY(${interpolate(printIn, [0, 1], [260, 0])}px) scale(${interpolate(printIn, [0, 1], [0.95, 1])})`,
              opacity: interpolate(printIn, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
            }}
          >
            {CAPTURES.qrPrintout ? (
              <Img
                src={staticFile(CAPTURES.qrPrintout)}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', borderRadius: 26 }}
              />
            ) : (
              <PrintSheet frame={frame} />
            )}
          </div>
        )}

        {!showPrint && (
          <AnimatedCursor
            color={COLORS.emerald}
            visibleFrom={20}
            hideAt={112}
            path={[
              { at: 20, x: 740, y: 120 },
              { at: 100, x: 272, y: 140 },
              { at: 126, x: 272, y: 140 },
            ]}
            taps={[{ at: 110, x: 272, y: 140 }]}
          />
        )}
      </div>

      <SwapCaption text={caption} at={capAt} />
    </IvoryStage>
  )
}
