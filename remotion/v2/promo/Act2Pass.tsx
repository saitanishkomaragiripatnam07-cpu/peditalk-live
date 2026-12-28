import React from 'react'
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { Apple, Bone, Brain, Ear, Mic, Plus, ShieldAlert, Sparkles, Thermometer, Wind } from 'lucide-react'
import { APPLE_SPRING, COLORS, FONTS, TAP_SPRING } from '../../theme'
import { CheckIcon } from '../../components/MotionKit'
import { AnimatedCursor, HookHeader, SfxTrack, type SfxEvent } from '../../components/LaunchKit'
import { IvoryStage, PanelMedia, SwapCaption, CAPTURES, card } from './shared'

const PASS_SFX: SfxEvent[] = [
  { at: 2, sound: 'whoosh', volume: 0.5 },
  { at: 108, sound: 'click' },
  { at: 112, sound: 'pop' },
  { at: 208, sound: 'click' },
  { at: 212, sound: 'pop' },
  { at: 380, sound: 'whoosh', volume: 0.5 },
  { at: 404, sound: 'click' },
  { at: 444, sound: 'click' },
  { at: 484, sound: 'click' },
  { at: 556, sound: 'click', volume: 0.7 },
  { at: 604, sound: 'pop' },
  { at: 700, sound: 'pop', volume: 0.5 },
]

const AARAV_AT = 108
const DIYA_AT = 208
const STEP2_AT = 380
const TYPE_START = 556
const TYPE_END = 600
const ADD_AT = 604
const CUSTOM_TEXT = 'Ear popping'

const PROFILES = [
  { id: 'maya', name: 'Maya', meta: '· 16' },
  { id: 'aarav', name: 'Aarav', meta: '· 7 · Child' },
  { id: 'diya', name: 'Diya', meta: '· 4 · Child' },
]

const SYMPTOMS = [
  { id: 'fever', label: 'Fever', Icon: Thermometer },
  { id: 'throat', label: 'Sore throat', Icon: Mic },
  { id: 'cough', label: 'Cough', Icon: Wind },
  { id: 'ear', label: 'Ear pain', Icon: Ear },
  { id: 'stomach', label: 'Stomach ache', Icon: Apple },
  { id: 'head', label: 'Headache', Icon: Brain },
  { id: 'body', label: 'Body aches', Icon: Bone },
  { id: 'rash', label: 'Rash', Icon: Sparkles },
]

const SELECTED: Record<string, number> = { fever: 404, throat: 444, cough: 484 }

const PassField: React.FC<{ label: string; value: string; filled: boolean; red?: boolean; popAt: number }> = ({
  label,
  value,
  filled,
  red = false,
  popAt,
}) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const pop = spring({ frame: frame - popAt, fps, config: TAP_SPRING })
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        padding: '12px 16px',
        borderRadius: 20,
        border: `2px solid ${filled ? (red ? COLORS.red : COLORS.emerald) : COLORS.border}`,
        backgroundColor: filled ? (red ? COLORS.redSoft : COLORS.emeraldSoft) : COLORS.ivory,
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        transform: filled ? `scale(${interpolate(pop, [0, 1], [0.93, 1])})` : undefined,
      }}
    >
      <span
        style={{
          fontFamily: FONTS.mono,
          fontSize: 11.5,
          fontWeight: 800,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: filled ? (red ? COLORS.red : COLORS.emeraldDeep) : COLORS.muted,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: FONTS.sans,
          fontSize: 23,
          fontWeight: 800,
          color: filled ? COLORS.ink : 'rgba(91,97,112,0.55)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {value}
      </span>
    </div>
  )
}

const StepHeader: React.FC<{ step: number }> = ({ step }) => {
  const steps = ['Patient', 'Symptoms', 'Context', 'Urgency']
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        paddingBottom: 18,
        borderBottom: `1.5px solid ${COLORS.border}`,
      }}
    >
      <div
        style={{
          width: 50,
          height: 50,
          borderRadius: 999,
          backgroundColor: COLORS.ivory,
          border: `1.5px solid ${COLORS.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: COLORS.muted,
          fontSize: 22,
          flexShrink: 0,
        }}
      >
        ←
      </div>
      <div style={{ flex: 1, display: 'flex', gap: 9 }}>
        {steps.map((s, i) => {
          const done = i < step
          const current = i === step
          return (
            <div key={s} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div style={{ height: 7, borderRadius: 999, backgroundColor: COLORS.secondary, overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: done ? '100%' : current ? '55%' : '0%',
                    borderRadius: 999,
                    backgroundColor: COLORS.emerald,
                  }}
                />
              </div>
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 10.5,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: current ? COLORS.emerald : COLORS.muted,
                  textAlign: 'center',
                }}
              >
                {i + 1}. {s}
              </span>
            </div>
          )
        })}
      </div>
      <span style={{ fontFamily: FONTS.mono, fontSize: 19, fontWeight: 800, color: COLORS.muted, width: 44, textAlign: 'right' }}>
        {step + 1}/4
      </span>
    </div>
  )
}

const PassPanel: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const patient: 'aarav' | 'diya' | null = frame < AARAV_AT ? null : frame < DIYA_AT ? 'aarav' : 'diya'
  const fillAt = patient === 'diya' ? DIYA_AT : AARAV_AT
  const filled = patient !== null
  const fillPop = spring({ frame: frame - fillAt, fps, config: TAP_SPRING })
  const stepTwo = frame >= STEP2_AT
  const stepTwoIn = spring({ frame: frame - STEP2_AT, fps, config: APPLE_SPRING })

  const name = patient === 'diya' ? 'Diya Patel' : patient === 'aarav' ? 'Aarav Patel' : 'e.g., Maya Patel'
  const age = patient === 'diya' ? '4' : patient === 'aarav' ? '7' : '—'
  const weight = patient === 'diya' ? '34 lbs' : patient === 'aarav' ? '55 lbs' : 'Optional'
  const allergy = patient === 'diya' ? 'Peanuts' : patient === 'aarav' ? 'Penicillin' : 'None'
  const condition = patient === 'diya' ? 'Eczema' : patient === 'aarav' ? 'Asthma' : 'None'
  const firstName = patient === 'diya' ? 'Diya' : 'Aarav'

  const typedCount = Math.max(
    0,
    Math.floor(
      interpolate(frame, [TYPE_START, TYPE_END], [0, CUSTOM_TEXT.length], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }),
    ),
  )
  const typed = frame >= ADD_AT ? '' : CUSTOM_TEXT.slice(0, typedCount)
  const customAdded = frame >= ADD_AT
  const addPop = spring({ frame: frame - ADD_AT, fps, config: TAP_SPRING })
  const selectedCount = 3 + (customAdded ? 1 : 0)

  return (
    <div style={{ position: 'relative', height: '100%' }}>
      <div
        style={{
          ...card,
          height: '100%',
          padding: 28,
          borderRadius: 44,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {!stepTwo ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              minHeight: 0,
              opacity: interpolate(frame, [370, 380], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
            }}
          >
            <StepHeader step={0} />

            {/* Family profiles: one tap autofills the whole patient step */}
            <div
              style={{
                marginTop: 18,
                padding: 18,
                borderRadius: 24,
                backgroundColor: 'rgba(239,235,228,0.42)',
                border: `1.5px solid ${COLORS.border}`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 13.5,
                    fontWeight: 800,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: COLORS.muted,
                  }}
                >
                  Family profiles
                </span>
                {filled ? (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 14px',
                      borderRadius: 999,
                      backgroundColor: COLORS.emerald,
                      color: COLORS.ivory,
                      fontFamily: FONTS.sans,
                      fontSize: 15.5,
                      fontWeight: 800,
                      transform: `scale(${interpolate(fillPop, [0, 1], [0.6, 1])})`,
                      opacity: interpolate(fillPop, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
                    }}
                  >
                    <CheckIcon size={15} color={COLORS.ivory} strokeWidth={3.4} />
                    Autofilled
                  </span>
                ) : (
                  <span
                    style={{
                      padding: '6px 14px',
                      borderRadius: 999,
                      backgroundColor: COLORS.white,
                      border: `1.5px solid ${COLORS.border}`,
                      fontFamily: FONTS.sans,
                      fontSize: 15,
                      fontWeight: 700,
                      color: COLORS.ink,
                    }}
                  >
                    + Save profile
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                {PROFILES.map((p) => {
                  const active = patient === p.id
                  return (
                    <span
                      key={p.id}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '10px 18px',
                        borderRadius: 999,
                        border: `2px solid ${active ? COLORS.emerald : COLORS.border}`,
                        backgroundColor: active ? COLORS.emerald : COLORS.white,
                        color: active ? COLORS.ivory : COLORS.ink,
                        fontFamily: FONTS.sans,
                        fontSize: 19,
                        fontWeight: 800,
                        transform: active ? `scale(${interpolate(fillPop, [0, 1], [0.92, 1])})` : undefined,
                      }}
                    >
                      {active ? <CheckIcon size={16} color={COLORS.ivory} strokeWidth={3.4} /> : null}
                      {p.name}
                      <span style={{ opacity: 0.72, fontWeight: 600 }}>{p.meta}</span>
                    </span>
                  )
                })}
              </div>
            </div>

            <div
              style={{
                marginTop: 20,
                fontFamily: FONTS.sans,
                fontSize: 38,
                fontWeight: 800,
                letterSpacing: '-0.035em',
                color: COLORS.ink,
              }}
            >
              Who is this pass for?
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <div style={{ flex: 1.5 }}>
                <PassField label="Patient name" value={name} filled={filled} popAt={fillAt} />
              </div>
              <div style={{ flex: 0.55 }}>
                <PassField label="Age" value={age} filled={filled} popAt={fillAt + 4} />
              </div>
              <div style={{ flex: 0.9 }}>
                <PassField label="Weight" value={weight} filled={filled} popAt={fillAt + 8} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <PassField label="Known allergies" value={allergy} filled={filled} red popAt={fillAt + 12} />
              <PassField label="Chronic conditions" value={condition} filled={filled} popAt={fillAt + 16} />
            </div>

            <div style={{ marginTop: 18 }}>
              <span style={{ fontFamily: FONTS.sans, fontSize: 17, fontWeight: 800, color: COLORS.ink }}>Relationship</span>
              <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                {['Self / Teen', 'Child', 'Family Member'].map((rel) => {
                  const active = filled ? rel === 'Child' : rel === 'Self / Teen'
                  return (
                    <div
                      key={rel}
                      style={{
                        flex: 1,
                        padding: '14px 8px',
                        borderRadius: 18,
                        textAlign: 'center',
                        border: `2px solid ${active ? COLORS.emerald : COLORS.border}`,
                        backgroundColor: active ? COLORS.emerald : COLORS.ivory,
                        color: active ? COLORS.ivory : COLORS.ink,
                        fontFamily: FONTS.sans,
                        fontWeight: 800,
                        fontSize: 18,
                      }}
                    >
                      {rel}
                    </div>
                  )
                })}
              </div>
            </div>

            <div
              style={{
                marginTop: 'auto',
                height: 70,
                borderRadius: 999,
                backgroundColor: COLORS.ink,
                color: COLORS.ivory,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONTS.sans,
                fontSize: 25,
                fontWeight: 800,
                boxShadow: '0 16px 34px rgba(17,24,39,0.18)',
              }}
            >
              Next: Select all symptoms →
            </div>
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              minHeight: 0,
              opacity: interpolate(stepTwoIn, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
              transform: `translateX(${interpolate(stepTwoIn, [0, 1], [46, 0])}px)`,
            }}
          >
            <StepHeader step={1} />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 }}>
              <div>
                <div
                  style={{
                    fontFamily: FONTS.sans,
                    fontSize: 36,
                    fontWeight: 800,
                    letterSpacing: '-0.035em',
                    lineHeight: 1.1,
                    color: COLORS.ink,
                  }}
                >
                  What&apos;s bothering {firstName}?
                </div>
                <div style={{ marginTop: 3, fontFamily: FONTS.sans, fontSize: 15.5, fontWeight: 600, color: COLORS.muted }}>
                  Select all that apply — or type any symptom not listed.
                </div>
              </div>
              <span
                style={{
                  padding: '8px 14px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(5,150,105,0.12)',
                  color: COLORS.emeraldDeep,
                  fontFamily: FONTS.mono,
                  fontSize: 13.5,
                  fontWeight: 800,
                  whiteSpace: 'nowrap',
                }}
              >
                {selectedCount} selected
              </span>
            </div>

            {/* Multi-select symptom tiles */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }}>
              {SYMPTOMS.map(({ id, label, Icon }) => {
                const selectAt = SELECTED[id]
                const selected = selectAt !== undefined && frame >= selectAt
                const pop = selectAt !== undefined ? spring({ frame: frame - selectAt, fps, config: TAP_SPRING }) : 0
                return (
                  <div
                    key={id}
                    style={{
                      height: 82,
                      borderRadius: 20,
                      border: `2px solid ${selected ? COLORS.emerald : COLORS.border}`,
                      backgroundColor: selected ? COLORS.emerald : COLORS.ivory,
                      color: selected ? COLORS.ivory : COLORS.ink,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '0 16px',
                      transform: selected ? `scale(${interpolate(pop, [0, 1], [0.92, 1])})` : undefined,
                      boxShadow: selected ? '0 12px 24px rgba(5,150,105,0.22)' : 'none',
                    }}
                  >
                    <span
                      style={{
                        width: 38,
                        height: 38,
                        flexShrink: 0,
                        borderRadius: 12,
                        backgroundColor: selected ? 'rgba(250,248,245,0.2)' : 'rgba(5,150,105,0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {selected ? (
                        <CheckIcon size={19} color={COLORS.ivory} strokeWidth={3.4} />
                      ) : (
                        <Icon size={21} color={COLORS.emerald} strokeWidth={2.4} />
                      )}
                    </span>
                    <span style={{ fontFamily: FONTS.sans, fontSize: 20, fontWeight: 800 }}>{label}</span>
                  </div>
                )
              })}
            </div>

            {/* Custom unlisted symptom */}
            <div
              style={{
                marginTop: 14,
                padding: 16,
                borderRadius: 22,
                border: `2px dashed rgba(5,150,105,0.4)`,
                backgroundColor: 'rgba(5,150,105,0.03)',
              }}
            >
              <div style={{ fontFamily: FONTS.sans, fontSize: 16.5, fontWeight: 800, color: COLORS.ink }}>
                Not listed above? Add any other symptom or issue
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                <div
                  style={{
                    flex: 1,
                    height: 46,
                    borderRadius: 14,
                    border: `2px solid ${typed ? COLORS.emerald : COLORS.border}`,
                    backgroundColor: COLORS.white,
                    padding: '0 14px',
                    display: 'flex',
                    alignItems: 'center',
                    fontFamily: FONTS.sans,
                    fontSize: 18,
                    fontWeight: typed ? 700 : 500,
                    color: typed ? COLORS.ink : 'rgba(91,97,112,0.6)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                  }}
                >
                  {typed || 'e.g., Ear popping, ankle swelling, blurred vision…'}
                </div>
                <div
                  style={{
                    height: 46,
                    padding: '0 18px',
                    borderRadius: 14,
                    backgroundColor: customAdded ? COLORS.emeraldDeep : COLORS.emerald,
                    color: COLORS.ivory,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontFamily: FONTS.sans,
                    fontSize: 17,
                    fontWeight: 800,
                    flexShrink: 0,
                    transform: `scale(${frame >= 592 && frame < 616 ? interpolate(spring({ frame: frame - 592, fps, config: TAP_SPRING }), [0, 1], [0.92, 1]) : 1})`,
                  }}
                >
                  <Plus size={17} color={COLORS.ivory} />
                  Add
                </div>
              </div>
              {customAdded && (
                <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 7,
                      padding: '7px 13px',
                      borderRadius: 999,
                      backgroundColor: COLORS.emeraldSoft,
                      border: `1.5px solid ${COLORS.emerald}`,
                      fontFamily: FONTS.sans,
                      fontSize: 16.5,
                      fontWeight: 800,
                      color: COLORS.emeraldDeep,
                      transform: `scale(${interpolate(addPop, [0, 1], [0.7, 1])})`,
                    }}
                  >
                    <CheckIcon size={15} color={COLORS.emeraldDeep} strokeWidth={3.4} />
                    {CUSTOM_TEXT}
                  </span>
                  <span
                    style={{
                      padding: '7px 12px',
                      borderRadius: 999,
                      backgroundColor: COLORS.ivory,
                      border: `1.5px dashed ${COLORS.border}`,
                      fontFamily: FONTS.mono,
                      fontSize: 12,
                      fontWeight: 800,
                      letterSpacing: '0.08em',
                      color: COLORS.muted,
                    }}
                  >
                    CUSTOM · ADDED TO PASS
                  </span>
                </div>
              )}
            </div>

            {/* Urgency banner + allergy + priority question */}
            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 16px',
                  borderRadius: 16,
                  backgroundColor: COLORS.amberBright,
                  color: COLORS.ink,
                  fontFamily: FONTS.mono,
                  fontSize: 13.5,
                  fontWeight: 800,
                  letterSpacing: '0.1em',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 9, height: 9, borderRadius: 999, backgroundColor: COLORS.ink }} />
                  MODERATE URGENCY · 5/10
                </span>
                <span>PT-4M8Q</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '10px 13px',
                    borderRadius: 14,
                    backgroundColor: COLORS.redSoft,
                    border: '1.5px solid rgba(220,38,38,0.35)',
                    color: '#B91C1C',
                    fontFamily: FONTS.sans,
                    fontSize: 16,
                    fontWeight: 800,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <ShieldAlert size={17} color="#B91C1C" />
                  Allergy: Peanuts
                </span>
                <span
                  style={{
                    flex: 1,
                    padding: '11px 14px',
                    borderRadius: 14,
                    backgroundColor: COLORS.coral,
                    color: COLORS.ink,
                    fontFamily: FONTS.sans,
                    fontSize: 17.5,
                    fontWeight: 800,
                    lineHeight: 1.2,
                  }}
                >
                  Priority: “Is this more likely a virus or strep?”
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <AnimatedCursor
        color={COLORS.emerald}
        visibleFrom={30}
        hideAt={790}
        path={[
          { at: 40, x: 730, y: 130 },
          { at: 100, x: 286, y: 203 },
          { at: 112, x: 286, y: 203 },
          { at: 196, x: 484, y: 203 },
          { at: 212, x: 484, y: 203 },
          { at: 390, x: 242, y: 220 },
          { at: 404, x: 242, y: 220 },
          { at: 434, x: 678, y: 220 },
          { at: 444, x: 678, y: 220 },
          { at: 474, x: 242, y: 312 },
          { at: 484, x: 242, y: 312 },
          { at: 544, x: 410, y: 622 },
          { at: 560, x: 410, y: 622 },
          { at: 590, x: 831, y: 622 },
          { at: 760, x: 831, y: 622 },
        ]}
        taps={[
          { at: 108, x: 286, y: 203 },
          { at: 208, x: 484, y: 203 },
          { at: 404, x: 242, y: 220 },
          { at: 444, x: 678, y: 220 },
          { at: 484, x: 242, y: 312 },
          { at: 556, x: 410, y: 622 },
          { at: 604, x: 831, y: 622 },
        ]}
      />
    </div>
  )
}

/**
 * ACT 2 — 8-22s. 30-second Checkup Pass: multi-child profiles autofill in one
 * tap, then multi-select symptoms, custom "Ear popping", allergy chip, and urgency.
 */
export const Act2Pass: React.FC = () => {
  const frame = useCurrentFrame()

  let caption = 'Save each child once. Tap to autofill.'
  let capAt = 0
  if (frame >= ADD_AT) {
    caption = 'Allergies stand out. Your pass is ready in 30 seconds.'
    capAt = ADD_AT
  } else if (frame >= STEP2_AT) {
    caption = 'Select all that apply — or type your own symptom.'
    capAt = STEP2_AT
  } else if (frame >= DIYA_AT) {
    caption = 'Switch siblings in seconds — no retyping.'
    capAt = DIYA_AT
  } else if (frame >= AARAV_AT) {
    caption = 'One tap fills name, age, weight, allergy, history.'
    capAt = AARAV_AT
  }

  return (
    <IvoryStage>
      <SfxTrack events={PASS_SFX} />
      <HookHeader
        eyebrow="Checkup Pass"
        lines={['30-Second', <span key="p">Checkup <span style={{ color: COLORS.emerald }}>Pass</span></span>]}
      />
      <div style={{ position: 'absolute', top: 430, left: 80, width: 920, height: 1000 }}>
        <PanelMedia src={CAPTURES.checkupPass} radius={44} fallback={<PassPanel />} />
      </div>
      <SwapCaption text={caption} at={capAt} />
    </IvoryStage>
  )
}
