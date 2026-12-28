import React from 'react'
import { AbsoluteFill, Series, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { Activity, BookOpen, Camera, CalendarPlus, Check, Clock, FileJson, Languages, Lock, Printer, QrCode, ShieldCheck, Sparkles, Stethoscope, Users } from 'lucide-react'
import { APPLE_SPRING, COLORS, FONTS, TAP_SPRING } from '../theme'
import { AmbientBackdrop, CheckIcon, CrispQrSvg, EcgWaveform, MaskedLine, PillEyebrow, SpecularSweep } from '../components/MotionKit'
import { BrandLogoMark } from '../components/BrandLogo'
import { SfxTrack, type SfxEvent } from '../components/LaunchKit'

export const V2_SPEC = { width: 1920, height: 1080, fps: 30, durationInFrames: 7200, seconds: 240 } as const

export const V2_CHAPTERS = [
  { id: 'reveal', start: 0, seconds: 25, label: 'Introducing PediTalk V2' },
  { id: 'tour', start: 25, seconds: 25, label: 'Tour, 4-tab nav & EN/ES' },
  { id: 'vitals', start: 50, seconds: 30, label: 'Plain-English vitals & triage' },
  { id: 'pass', start: 80, seconds: 35, label: 'Checkup Pass, school mode & exam split' },
  { id: 'handoff', start: 115, seconds: 35, label: 'Desktop clinic handoff' },
  { id: 'vault', start: 150, seconds: 35, label: 'Photo vault & co-parent diff' },
  { id: 'after', start: 185, seconds: 30, label: 'Decoder, .ics & Google sync' },
  { id: 'kit', start: 215, seconds: 25, label: 'Clinic QR kit & closing' },
] as const

const FPS = V2_SPEC.fps

const card: React.CSSProperties = {
  backgroundColor: COLORS.white,
  border: `2px solid ${COLORS.border}`,
  borderRadius: 28,
  boxShadow: '0 24px 60px rgba(17,24,39,0.10)',
}

function Pill({ children, tone = 'emerald' }: { children: React.ReactNode; tone?: 'emerald' | 'coral' | 'ink' | 'red' | 'amber' }) {
  const bg = tone === 'emerald' ? 'rgba(5,150,105,0.12)' : tone === 'coral' ? 'rgba(249,115,22,0.14)' : tone === 'red' ? 'rgba(220,38,38,0.12)' : tone === 'amber' ? 'rgba(245,158,11,0.18)' : 'rgba(17,24,39,0.08)'
  const fg = tone === 'emerald' ? COLORS.emeraldDeep : tone === 'coral' ? '#C2410C' : tone === 'red' ? '#B91C1C' : tone === 'amber' ? '#92400E' : COLORS.ink
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 18px', borderRadius: 999, backgroundColor: bg, color: fg, fontFamily: FONTS.mono, fontSize: 17, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
      {children}
    </span>
  )
}

function Slide({
  chapterIndex,
  startFrame,
  children,
  eyebrow,
  title,
  subtitle,
  dark = false,
}: {
  chapterIndex: number
  startFrame: number
  children: React.ReactNode
  eyebrow: string
  title: React.ReactNode
  subtitle?: string
  dark?: boolean
}) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const ch = V2_CHAPTERS[chapterIndex]
  const globalFrame = startFrame + frame
  const totalSeconds = V2_SPEC.seconds
  const progress = Math.min(1, Math.max(0, globalFrame / (fps * totalSeconds)))
  const enter = spring({ frame, fps, config: APPLE_SPRING })
  const clock = `${String(ch.start / 60 | 0).padStart(2, '0')}:${String(ch.start % 60).padStart(2, '0')}`
  return (
    <AbsoluteFill style={{ backgroundColor: dark ? COLORS.ink : COLORS.ivory, overflow: 'hidden' }}>
      {!dark && <AmbientBackdrop />}
      {dark && (
        <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 22% 18%, rgba(5,150,105,0.28), transparent 55%), radial-gradient(circle at 82% 82%, rgba(249,115,22,0.22), transparent 55%)` }} />
      )}
      <div style={{ position: 'absolute', top: 44, left: 68, right: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <BrandLogoMark size={40} />
          <span style={{ fontFamily: FONTS.sans, fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em', color: dark ? COLORS.ivory : COLORS.ink }}>
            Pedi<span style={{ color: dark ? COLORS.emeraldLight : COLORS.emerald }}>Talk</span>
            <span style={{ marginLeft: 12, fontFamily: FONTS.mono, fontSize: 15, fontWeight: 700, letterSpacing: '0.16em', color: dark ? 'rgba(250,248,245,0.6)' : COLORS.muted }}>V2 WALKTHROUGH</span>
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontFamily: FONTS.mono, fontSize: 16, fontWeight: 800, letterSpacing: '0.16em', color: dark ? 'rgba(250,248,245,0.7)' : COLORS.muted }}>
            CHAPTER {chapterIndex + 1}/8 · {clock}
          </span>
          <span style={{ fontFamily: FONTS.mono, fontSize: 16, fontWeight: 800, color: dark ? COLORS.emeraldLight : COLORS.emerald }}>{Math.round(progress * 100)}%</span>
        </div>
      </div>

      <div style={{ position: 'absolute', top: 116, left: 68, right: 68, zIndex: 15, display: 'flex', flexDirection: 'column', gap: 10, opacity: interpolate(enter, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }), transform: `translateY(${interpolate(enter, [0, 1], [26, 0])}px)` }}>
        <PillEyebrow text={eyebrow} delay={2} accent={dark ? COLORS.emeraldLight : COLORS.coral} dark={dark} />
        <div style={{ fontFamily: FONTS.sans, fontSize: 60, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1.02, color: dark ? COLORS.ivory : COLORS.ink }}>{title}</div>
        {subtitle && (
          <div style={{ fontFamily: FONTS.sans, fontSize: 25, fontWeight: 600, color: dark ? 'rgba(250,248,245,0.72)' : COLORS.muted, maxWidth: 1320, lineHeight: 1.3 }}>{subtitle}</div>
        )}
      </div>

      <div style={{ position: 'absolute', top: 306, left: 68, right: 68, bottom: 96, zIndex: 10 }}>{children}</div>

      {/* Persistent timeline */}
      <div style={{ position: 'absolute', left: 68, right: 68, bottom: 34, zIndex: 30 }}>
        <div style={{ height: 8, borderRadius: 999, backgroundColor: dark ? 'rgba(250,248,245,0.16)' : COLORS.secondary, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progress * 100}%`, borderRadius: 999, background: `linear-gradient(90deg, ${COLORS.emerald}, ${COLORS.emeraldLight} 55%, ${COLORS.coral})` }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 9, fontFamily: FONTS.mono, fontSize: 13, fontWeight: 700, color: dark ? 'rgba(250,248,245,0.5)' : COLORS.muted }}>
          {['0:00', '0:25', '0:50', '1:20', '1:55', '2:30', '3:05', '3:35', '4:00'].map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  )
}

/* ------------------------------- Chapter 1 ------------------------------- */
const RevealScene: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const hook = spring({ frame: frame - 50, fps, config: APPLE_SPRING })
  const chipsIn = spring({ frame: frame - 105, fps, config: APPLE_SPRING })
  return (
    <Slide chapterIndex={0} startFrame={startFrame} eyebrow="Introducing PediTalk V2" title={<span>Introducing PediTalk <span style={{ color: COLORS.emerald }}>V2</span></span>}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 34, textAlign: 'center' }}>
        <div style={{ overflow: 'hidden' }}>
          <div style={{ transform: `translateY(${interpolate(hook, [0, 1], [100, 0])}%)`, fontFamily: FONTS.sans, fontSize: 54, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1.08, color: COLORS.ink, maxWidth: 1480 }}>
            Unlimited features waiting for you —
            <span style={{ display: 'block', color: COLORS.emeraldDeep }}>same calm look, built for real visits.</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, opacity: interpolate(chipsIn, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }), transform: `translateY(${interpolate(chipsIn, [0, 1], [24, 0])}px)` }}>
          <Pill tone="emerald"><Lock size={18} /> Guest Mode first · stays on device</Pill>
          <Pill tone="ink"><ShieldCheck size={18} /> No HIPAA or live EHR claims</Pill>
          <Pill tone="red">Emergencies = 911</Pill>
        </div>
        <div style={{ marginTop: 8 }}>
          <EcgWaveform startFrame={10} duration={180} color={COLORS.emerald} width={920} height={104} strokeWidth={6} />
        </div>
      </div>
    </Slide>
  )
}

/* ------------------------------- Chapter 2 ------------------------------- */
const TourScene: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const tabs = ['Pass', 'Body & Decoder', 'Vitals & Care', 'Wallet']
  const active = frame > 170 ? 2 : frame > 90 ? 3 : 0
  const spotlight = spring({ frame: frame - 60, fps, config: APPLE_SPRING })
  const lang = frame > 300
  return (
    <Slide chapterIndex={1} startFrame={startFrame} eyebrow="Skippable spotlight tour · 4-tab navigation · EN | ES" title={<>A calmer app, in <span style={{ color: COLORS.emerald }}>four clear tabs</span>.</>} subtitle="Arrow coach marks you can skip or replay from “?” · “Try sample (Maya Patel)” · crisp 150ms transitions · working EN | ES toggle.">
      <div style={{ position: 'relative', height: '100%' }}>
        <div style={{ ...card, padding: 28, height: '100%', display: 'flex', flexDirection: 'column', gap: 24, position: 'relative', overflow: 'hidden' }}>
          {/* Desktop header mock */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 22px', borderRadius: 999, backgroundColor: COLORS.ivory, border: `2px solid ${COLORS.border}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <BrandLogoMark size={38} />
              <span style={{ fontFamily: FONTS.sans, fontSize: 26, fontWeight: 800 }}>PediTalk</span>
            </div>
            <div style={{ display: 'flex', gap: 8, padding: 6, borderRadius: 999, backgroundColor: COLORS.secondary }}>
              {tabs.map((tab, i) => (
                <span key={tab} style={{ padding: '11px 22px', borderRadius: 999, backgroundColor: active === i ? COLORS.white : 'transparent', boxShadow: active === i ? '0 4px 12px rgba(17,24,39,0.10)' : 'none', fontFamily: FONTS.sans, fontSize: 20, fontWeight: 800, color: active === i ? COLORS.ink : COLORS.muted }}>{tab}</span>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ display: 'flex', borderRadius: 999, overflow: 'hidden', border: `2px solid ${COLORS.border}`, fontFamily: FONTS.mono, fontSize: 17, fontWeight: 800 }}>
                <span style={{ padding: '8px 14px', backgroundColor: lang ? 'transparent' : COLORS.ink, color: lang ? COLORS.muted : COLORS.ivory }}>EN</span>
                <span style={{ padding: '8px 14px', backgroundColor: lang ? COLORS.emerald : 'transparent', color: lang ? COLORS.ivory : COLORS.muted }}>ES</span>
              </div>
              <span style={{ width: 40, height: 40, borderRadius: 999, backgroundColor: COLORS.secondary, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.sans, fontWeight: 800, fontSize: 22 }}>?</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 24, flex: 1, minHeight: 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <Pill tone="coral"><Sparkles size={17} /> Step 1 of 4 · 30-sec Checkup Pass</Pill>
              <div style={{ fontFamily: FONTS.sans, fontSize: 46, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1.04 }}>Walk in ready,<br />with a pass in hand.</div>
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <span style={{ padding: '16px 26px', borderRadius: 999, backgroundColor: COLORS.ink, color: COLORS.ivory, fontFamily: FONTS.sans, fontSize: 23, fontWeight: 800 }}>Make my pass</span>
                <span style={{ padding: '16px 26px', borderRadius: 999, backgroundColor: COLORS.emeraldSoft, border: `2px dashed ${COLORS.emerald}`, color: COLORS.emeraldDeep, fontFamily: FONTS.sans, fontSize: 23, fontWeight: 800 }}>Try sample (Maya Patel)</span>
              </div>
              <div style={{ padding: '16px 20px', borderRadius: 22, backgroundColor: COLORS.ivory, border: `2px solid ${COLORS.border}`, fontFamily: FONTS.sans, fontSize: 21, fontWeight: 700, color: COLORS.muted }}>
                Arrow spotlight tour · Esc to close · Skip / Don&apos;t show again · Replay from “?”
              </div>
            </div>
            <div style={{ position: 'relative', borderRadius: 26, background: `linear-gradient(160deg, ${COLORS.emerald} 0%, ${COLORS.emeraldDeep} 100%)`, padding: 26, color: COLORS.ivory, display: 'flex', flexDirection: 'column', gap: 12, overflow: 'hidden' }}>
              <SpecularSweep startFrame={20} duration={70} borderRadius={26} intensity={0.28} />
              <span style={{ fontFamily: FONTS.mono, fontSize: 15, fontWeight: 800, letterSpacing: '0.14em', opacity: 0.85 }}>PEDITALK PASS · PT-7K2M</span>
              <span style={{ fontFamily: FONTS.sans, fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em' }}>Maya Patel · 16 · 118 lbs</span>
              <span style={{ fontFamily: FONTS.sans, fontSize: 20, fontWeight: 700, opacity: 0.9 }}>Sleep &amp; Fatigue · Headaches &amp; Pain</span>
              <span style={{ marginTop: 'auto', padding: '14px 18px', borderRadius: 18, backgroundColor: COLORS.coral, color: COLORS.ink, fontFamily: FONTS.sans, fontSize: 20, fontWeight: 800 }}>“Is it worth checking my iron stores?”</span>
            </div>
          </div>

          {/* Spotlight coach mark */}
          <div style={{ position: 'absolute', right: 120, top: 170, opacity: interpolate(spotlight, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }), transform: `scale(${interpolate(spotlight, [0, 1], [0.85, 1])})`, padding: '14px 20px', borderRadius: 20, backgroundColor: COLORS.white, border: `3px solid ${COLORS.emerald}`, boxShadow: '0 20px 40px rgba(17,24,39,0.22)', fontFamily: FONTS.sans, fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: COLORS.emerald }} />
            “Try sample” autofills the whole pass
          </div>
        </div>
      </div>
    </Slide>
  )
}

/* ------------------------------- Chapter 3 ------------------------------- */
const VitalsScene: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const plain = frame > 170
  const check = frame > 360
  const bars = [
    { label: 'Heart rate', value: '76 bpm', range: 'Typical 60–100', pct: 45, color: COLORS.emerald },
    { label: 'Breathing', value: '16 /min', range: 'Typical 12–20', pct: 50, color: COLORS.emerald },
    { label: 'Temperature', value: '100.8°F', range: 'Fever ≥ 100.4°F', pct: 88, color: COLORS.red },
    { label: 'Sleep', value: '9 hrs', range: 'Target 8–10 hrs', pct: 50, color: COLORS.emerald },
  ]
  const choices = [
    { title: 'Call 911 now', hint: 'Trouble breathing · blue lips · seizure · hard to wake', color: COLORS.red, bg: COLORS.redSoft, active: check && frame < 470 },
    { title: 'Nurse line today', hint: 'Fever under 3 months · cannot keep fluids down', color: COLORS.amber, bg: COLORS.amberSoft, active: check && frame >= 470 && frame < 620 },
    { title: 'Routine visit', hint: 'No red flags · watch and bring your questions', color: COLORS.emerald, bg: COLORS.emeraldSoft, active: check && frame >= 620 },
  ]
  return (
    <Slide chapterIndex={2} startFrame={startFrame} eyebrow="Plain-English vitals & triage clarity" title={<>Calm numbers. <span style={{ color: COLORS.emerald }}>Clear next steps.</span></>} subtitle="Flip on “Plain English” for what each number usually means, the limits, and what to ask. Finish every pass with a 3-step Red-Flag vs. Wait check.">
      <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: 26, height: '100%' }}>
        <div style={{ ...card, padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: FONTS.sans, fontSize: 26, fontWeight: 800 }}>Adolescent · 13–18</span>
            <span style={{ padding: '9px 18px', borderRadius: 999, backgroundColor: plain ? COLORS.emerald : COLORS.secondary, color: plain ? COLORS.ivory : COLORS.ink, fontFamily: FONTS.sans, fontSize: 18, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <BookOpen size={18} /> Plain English {plain ? 'ON' : ''}
            </span>
          </div>
          {bars.map((bar, i) => (
            <div key={bar.label} style={{ display: 'flex', flexDirection: 'column', gap: 8, opacity: interpolate(frame, [14 + i * 8, 30 + i * 8], [0.3, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONTS.sans, fontSize: 21, fontWeight: 800 }}>
                <span>{bar.label} <span style={{ color: COLORS.muted, fontWeight: 600 }}>· {bar.range}</span></span>
                <span style={{ color: bar.color }}>{bar.value}</span>
              </div>
              <div style={{ position: 'relative', height: 26, borderRadius: 999, backgroundColor: COLORS.secondary }}>
                <div style={{ position: 'absolute', top: 4, bottom: 4, left: '18%', width: '60%', borderRadius: 999, backgroundColor: 'rgba(5,150,105,0.16)' }} />
                <div style={{ position: 'absolute', top: '50%', left: `${bar.pct}%`, width: 28, height: 28, borderRadius: 999, backgroundColor: bar.color, border: `4px solid ${COLORS.white}`, transform: 'translate(-50%, -50%)', boxShadow: '0 4px 12px rgba(17,24,39,0.2)' }} />
              </div>
            </div>
          ))}
          {plain && (
            <div style={{ marginTop: 'auto', padding: '16px 18px', borderRadius: 20, backgroundColor: COLORS.emeraldSoft, border: `2px solid rgba(5,150,105,0.28)`, fontFamily: FONTS.sans, fontSize: 19, fontWeight: 700, lineHeight: 1.32, color: COLORS.ink }}>
              <strong>What it means:</strong> fever, nerves, or dehydration can raise heart and breathing rates. <strong>Limits:</strong> typical ranges for learning — not a diagnosis. <strong>Ask:</strong> “Are these typical for my age?”
            </div>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontFamily: FONTS.sans, fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em' }}>Red-Flag vs. Wait check</div>
          {choices.map((choice, i) => {
            const pop = spring({ frame: frame - (360 + i * 110), fps, config: TAP_SPRING })
            return (
              <div key={choice.title} style={{ ...card, padding: '20px 22px', borderColor: choice.active ? choice.color : COLORS.border, backgroundColor: choice.active ? choice.bg : COLORS.white, borderWidth: choice.active ? 3 : 2, transform: `scale(${choice.active ? interpolate(pop, [0, 1], [0.94, 1]) : 1})`, display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: FONTS.sans, fontSize: 27, fontWeight: 800, color: choice.active ? choice.color : COLORS.ink }}>
                  {choice.active ? <CheckIcon size={22} color={choice.color} /> : <span style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: choice.color }} />}
                  {choice.title}
                </span>
                <span style={{ fontFamily: FONTS.sans, fontSize: 19, fontWeight: 600, color: COLORS.muted, lineHeight: 1.3 }}>{choice.hint}</span>
              </div>
            )
          })}
        </div>
      </div>
    </Slide>
  )
}

/* ------------------------------- Chapter 4 ------------------------------- */
const PassScene: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const split = frame > 300
  const school = frame > 560
  const flip = spring({ frame: frame - 40, fps, config: { mass: 0.9, stiffness: 130, damping: 18 } })
  return (
    <Slide chapterIndex={3} startFrame={startFrame} eyebrow="Checkup Pass · School / Coach Mode · Exam Split · QR print" title={<>One pass. <span style={{ color: COLORS.emerald }}>Every caregiver and clinician.</span></>} subtitle="Multi-select symptoms, custom chips, urgency, and a #1 question. Add a condensed school/camp/coach card, or switch to a split-screen English | Español exam-room view.">
      <div style={{ display: 'grid', gridTemplateColumns: '0.9fr 1.1fr', gap: 26, height: '100%' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
          <div style={{ width: 430, borderRadius: 32, backgroundColor: COLORS.emerald, color: COLORS.ivory, padding: 26, boxShadow: '0 28px 60px rgba(5,150,105,0.28)', transform: `rotateY(${interpolate(flip, [0, 1], [-70, 0])}deg)`, position: 'relative', overflow: 'hidden' }}>
            <SpecularSweep startFrame={60} duration={70} borderRadius={32} intensity={0.3} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONTS.mono, fontSize: 14, fontWeight: 800, letterSpacing: '0.1em', opacity: 0.9 }}>
              <span>MODERATE URGENCY · 6/10</span><span>PT-7K2M</span>
            </div>
            <div style={{ marginTop: 16, fontFamily: FONTS.sans, fontSize: 28, fontWeight: 800 }}>PediTalk Pass</div>
            <div style={{ marginTop: 12, padding: '12px 16px', borderRadius: 18, backgroundColor: 'rgba(250,248,245,0.16)', fontFamily: FONTS.sans, fontSize: 19, fontWeight: 700 }}>Maya Patel · 16 · 118 lbs</div>
            <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['Sleep & Fatigue', 'Headaches & Pain', 'Lightheaded standing up'].map((c) => (
                <span key={c} style={{ padding: '7px 12px', borderRadius: 10, backgroundColor: 'rgba(250,248,245,0.2)', fontFamily: FONTS.sans, fontSize: 15, fontWeight: 800 }}>{c}</span>
              ))}
            </div>
            <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 18, backgroundColor: COLORS.coral, color: COLORS.ink, fontFamily: FONTS.sans, fontSize: 18, fontWeight: 800 }}>Priority: “Is it worth checking my iron stores?”</div>
          </div>
          {school && (
            <div style={{ ...card, padding: '16px 20px', width: 430, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontFamily: FONTS.mono, fontSize: 14, fontWeight: 800, letterSpacing: '0.12em', color: COLORS.coral }}>SCHOOL / CAMP / COACH PASS</span>
              <span style={{ fontFamily: FONTS.sans, fontSize: 18, fontWeight: 800 }}>Allergy: Penicillin · Inhaler: no · EpiPen: no</span>
              <span style={{ fontFamily: FONTS.sans, fontSize: 16, fontWeight: 600, color: COLORS.muted }}>Stop activity &amp; call for help: trouble breathing, fainting · 911</span>
            </div>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {!split ? (
            <>
              <div style={{ ...card, padding: 26, display: 'flex', flexDirection: 'column', gap: 16, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Printer size={26} color={COLORS.emerald} />
                  <span style={{ fontFamily: FONTS.sans, fontSize: 28, fontWeight: 800 }}>1-page QR print sheet</span>
                </div>
                {['Clinic letterhead + color urgency banner', 'Allergies, temp, meds, safety flags', 'Priority question + 30-second SBAR', 'QR to the clean read-only summary'].map((line, i) => (
                  <div key={line} style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: FONTS.sans, fontSize: 22, fontWeight: 700, opacity: interpolate(frame, [30 + i * 10, 46 + i * 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
                    <CheckIcon size={22} color={COLORS.emerald} /> {line}
                  </div>
                ))}
                <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 18, padding: 18, borderRadius: 22, backgroundColor: COLORS.ivory, border: `2px solid ${COLORS.border}` }}>
                  <CrispQrSvg size={110} />
                  <div style={{ fontFamily: FONTS.sans, fontSize: 20, fontWeight: 700, color: COLORS.muted }}>
                    <strong style={{ color: COLORS.ink, display: 'block', fontSize: 22 }}>Scan for the full summary</strong>
                    Opens the clean report + printable sheet. Print or save as PDF from any browser.
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 14 }}>
                <Pill tone="emerald"><QrCode size={17} /> 1-page print sheet</Pill>
                <Pill tone="coral"><Languages size={17} /> EN | ES built in</Pill>
                <Pill tone="ink"><Stethoscope size={17} /> Exam-Room split next</Pill>
              </div>
            </>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, flex: 1 }}>
              {[
                { lang: 'ENGLISH', emerald: false, concerns: 'Sleep & Fatigue · Headaches & Pain', story: 'Exhausted after 9 hrs of sleep with afternoon headaches.', question: 'Is it worth checking my iron stores?', sbar: 'S: 16-year-old here for sleep & fatigue…' },
                { lang: 'ESPAÑOL', emerald: true, concerns: 'Sueño y fatiga · Dolores de cabeza y dolor', story: 'Cansada después de 9 horas de sueño con dolores de cabeza.', question: '¿Vale la pena revisar mis reservas de hierro?', sbar: 'S: Adolescente de 16 años por sueño y fatiga…' },
              ].map((col) => (
                <div key={col.lang} style={{ ...card, padding: 22, display: 'flex', flexDirection: 'column', gap: 14, backgroundColor: col.emerald ? COLORS.emeraldSoft : COLORS.white }}> 
                  <span style={{ fontFamily: FONTS.mono, fontSize: 15, fontWeight: 800, letterSpacing: '0.14em', color: col.emerald ? COLORS.emeraldDeep : COLORS.muted }}>{col.lang}</span>
                  <div><span style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 800, color: COLORS.muted }}>PRESENTING CONCERNS</span><div style={{ fontFamily: FONTS.sans, fontSize: 22, fontWeight: 800 }}>{col.concerns}</div></div>
                  <div><span style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 800, color: COLORS.muted }}>WHAT HAPPENED</span><div style={{ fontFamily: FONTS.sans, fontSize: 19, fontWeight: 600, lineHeight: 1.3 }}>{col.story}</div></div>
                  <div style={{ padding: '14px 16px', borderRadius: 18, backgroundColor: COLORS.coral, color: COLORS.ink, fontFamily: FONTS.sans, fontSize: 20, fontWeight: 800 }}>{col.question}</div>
                  <div style={{ fontFamily: FONTS.sans, fontSize: 17, fontWeight: 600, color: COLORS.muted, lineHeight: 1.35 }}>{col.sbar}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Slide>
  )
}

/* ------------------------------- Chapter 5 ------------------------------- */
const HandoffScene: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const entered = spring({ frame: frame - 30, fps, config: APPLE_SPRING })
  const countdownSec = 2 * 3600 + 41 * 60 - Math.floor(frame / fps)
  const cd = `${String(Math.floor(countdownSec / 3600))}h ${String(Math.floor((countdownSec % 3600) / 60)).padStart(2, '0')}m ${String(countdownSec % 60).padStart(2, '0')}s`
  return (
    <Slide chapterIndex={4} startFrame={startFrame} eyebrow="No-license desktop clinic handoff console" title={<>Open it in <span style={{ color: COLORS.emerald }}>any browser</span>. No staff login.</>} subtitle="A read-only, desktop-first viewer at /handoff/[code]. Links expire in 2–4 hours, the family can end the share, and counts down live.">
      <div style={{ height: '100%', display: 'grid', gridTemplateColumns: '1fr', gap: 18 }}>
        <div style={{ ...card, overflow: 'hidden', display: 'flex', flexDirection: 'column', transform: `translateY(${interpolate(entered, [0, 1], [30, 0])}px)`, opacity: interpolate(entered, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }) }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 26px', backgroundColor: COLORS.ink, color: COLORS.ivory, fontFamily: FONTS.mono, fontSize: 17, fontWeight: 800 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}><Clock size={19} color="#FCD34D" /> Link expires in {cd}</span>
            <span style={{ opacity: 0.75, letterSpacing: '0.12em' }}>PATIENT-SUPPLIED HANDOFF · READ-ONLY</span>
          </div>
          <div style={{ padding: '22px 26px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: COLORS.emerald, color: COLORS.ivory, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Stethoscope size={26} /></span>
                <div>
                  <div style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, letterSpacing: '0.14em', color: COLORS.emerald }}>PEDITALK CLINIC HANDOFF</div>
                  <div style={{ fontFamily: FONTS.sans, fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em' }}>Maya Patel · Age 16 · 118 lbs</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                {['EN', 'ES'].map((l) => (
                  <span key={l} style={{ padding: '9px 16px', borderRadius: 999, backgroundColor: l === 'EN' ? COLORS.ink : COLORS.secondary, color: l === 'EN' ? COLORS.ivory : COLORS.ink, fontFamily: FONTS.mono, fontSize: 16, fontWeight: 800 }}>{l}</span>
                ))}
                <span style={{ padding: '9px 18px', borderRadius: 999, backgroundColor: COLORS.emerald, color: COLORS.ivory, fontFamily: FONTS.sans, fontSize: 17, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 8 }}><Check size={17} /> Copy SBAR for chart</span>
                <span style={{ padding: '9px 18px', borderRadius: 999, border: `2px solid ${COLORS.border}`, fontFamily: FONTS.sans, fontSize: 17, fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 8 }}><Printer size={17} /> Print</span>
              </div>
            </div>
            <div style={{ padding: '12px 18px', borderRadius: 18, backgroundColor: COLORS.amberSoft, border: '2px solid rgba(217,119,6,0.45)', fontFamily: FONTS.sans, fontSize: 17, fontWeight: 700, color: '#78350F' }}>
              Patient-supplied handoff summary — not the legal medical record and not a HIPAA-certified EHR portal. Emergencies = 911.
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 0.9fr', gap: 18 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, letterSpacing: '0.14em', color: COLORS.emerald }}>SBAR HANDOFF</div>
                {[
                  ['S', 'Situation', '16-year-old here for sleep & fatigue and headaches for a few weeks, moderate urgency (6/10).'],
                  ['B', 'Background', 'Exhausted after 9 hrs sleep, lightheaded standing up. Allergies: Penicillin. Temp 98.6°F.'],
                  ['A', 'Assessment', 'Patient-reported concerns. Safety flags: dizziness/fainting, missed school. No diagnosis made.'],
                  ['R', 'Request', '1) Is it worth checking iron stores? 2) When should I call if I feel faint?'],
                ].map(([key, label, text]) => (
                  <div key={key} style={{ display: 'flex', gap: 14, padding: '12px 16px', borderRadius: 18, backgroundColor: COLORS.ivory, border: `2px solid ${COLORS.border}` }}>
                    <span style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: COLORS.emerald, color: COLORS.ivory, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.mono, fontSize: 18, fontWeight: 800, flexShrink: 0 }}>{key}</span>
                    <span style={{ fontFamily: FONTS.sans, fontSize: 18, fontWeight: 700, lineHeight: 1.3 }}><span style={{ fontFamily: FONTS.mono, fontSize: 12, color: COLORS.muted, display: 'block', letterSpacing: '0.12em' }}>{label.toUpperCase()}</span>{text}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ padding: 18, borderRadius: 22, backgroundColor: COLORS.redSoft, border: '2px solid rgba(220,38,38,0.35)' }}>
                  <div style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, letterSpacing: '0.14em', color: '#B91C1C' }}>ALLERGIES</div>
                  <div style={{ fontFamily: FONTS.sans, fontSize: 24, fontWeight: 800 }}>Penicillin</div>
                </div>
                <div style={{ padding: 18, borderRadius: 22, backgroundColor: COLORS.ivory, border: `2px solid ${COLORS.border}`, flex: 1 }}>
                  <div style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, letterSpacing: '0.14em', color: COLORS.muted }}>EXPORTS</div>
                  <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 10, fontFamily: FONTS.sans, fontSize: 19, fontWeight: 700 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}><FileJson size={20} color={COLORS.emerald} /> JSON / FHIR-style bundle</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}><Printer size={20} color={COLORS.emerald} /> Clean 1–2 page print</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}><Lock size={20} color={COLORS.emerald} /> End share now · auto-expire</span>
                  </div>
                </div>
                <div style={{ padding: 16, borderRadius: 22, backgroundColor: COLORS.ink, color: COLORS.ivory, fontFamily: FONTS.sans, fontSize: 18, fontWeight: 700, textAlign: 'center' }}>
                  No staff account · no per-seat license
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Slide>
  )
}

/* ------------------------------- Chapter 6 ------------------------------- */
const VaultScene: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const rowsIn = spring({ frame: frame - 260, fps, config: APPLE_SPRING })
  return (
    <Slide chapterIndex={5} startFrame={startFrame} eyebrow="Photo Visit Vault & Co-Parent Diff" title={<>Photos stay local. <span style={{ color: COLORS.emerald }}>Changes stay clear.</span></>} subtitle="Keep up to 3 timestamped photos with body-pin labels in this browser. Photos enter a handoff only when you mark them and toggle sharing.">
      <div style={{ display: 'grid', gridTemplateColumns: '0.95fr 1.05fr', gap: 26, height: '100%' }}>
        <div style={{ ...card, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontFamily: FONTS.sans, fontSize: 25, fontWeight: 800 }}><Camera size={24} color={COLORS.emerald} /> Photo Visit Vault</span>
            <Pill tone="ink">Local only · 3/3</Pill>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {[
              { label: 'Throat', time: 'Mon 8:12 AM', color: '#FCA5A5', pin: 'Throat' },
              { label: 'Rash — arm', time: 'Tue 3:04 PM', color: '#FDBA74', pin: 'Arm' },
              { label: 'Injury site', time: 'Wed 6:40 PM', color: '#93C5FD', pin: 'Ankle' },
            ].map((photo, i) => (
              <div key={photo.label} style={{ display: 'flex', flexDirection: 'column', gap: 8, opacity: interpolate(frame, [18 + i * 10, 34 + i * 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
                <div style={{ position: 'relative', aspectRatio: '1 / 1', borderRadius: 20, backgroundColor: photo.color, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  <span style={{ width: 22, height: 22, borderRadius: 999, backgroundColor: COLORS.white, border: `5px solid ${COLORS.red}`, boxShadow: '0 4px 10px rgba(0,0,0,0.2)' }} />
                  <span style={{ position: 'absolute', bottom: 8, left: 8, padding: '4px 9px', borderRadius: 999, backgroundColor: COLORS.white, fontFamily: FONTS.mono, fontSize: 12, fontWeight: 800 }}>{photo.pin}</span>
                </div>
                <span style={{ fontFamily: FONTS.sans, fontSize: 17, fontWeight: 800 }}>{photo.label}</span>
                <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 700, color: COLORS.muted }}>{photo.time}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 'auto', padding: '14px 18px', borderRadius: 18, backgroundColor: COLORS.ivory, border: `2px solid ${COLORS.border}`, fontFamily: FONTS.sans, fontSize: 18, fontWeight: 700, color: COLORS.muted }}>
            <strong style={{ color: COLORS.ink }}>Share in handoff</strong> is off by default. Photos are downscaled and kept on this device unless you opt in.
          </div>
        </div>
        <div style={{ ...card, padding: 24, display: 'flex', flexDirection: 'column', gap: 14, transform: `translateY(${interpolate(rowsIn, [0, 1], [26, 0])}px)`, opacity: interpolate(rowsIn, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }) }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontFamily: FONTS.sans, fontSize: 25, fontWeight: 800 }}><Users size={24} color={COLORS.coral} /> What changed since last visit</span>
          <span style={{ fontFamily: FONTS.mono, fontSize: 14, fontWeight: 800, letterSpacing: '0.12em', color: COLORS.coral }}>CO-PARENT DIFF · 4 CHANGES</span>
          {[
            ['Urgency', 'Low · 2/10', 'Moderate · 6/10'],
            ['Concerns', 'Sleep & Fatigue', 'Sleep & Fatigue · Headaches & Pain'],
            ['Temperature', '98.4°F', '100.8°F'],
            ['Priority question', '“How much sleep is normal?”', '“Is it worth checking my iron stores?”'],
          ].map(([label, before, after]) => (
            <div key={label} style={{ padding: '14px 18px', borderRadius: 18, backgroundColor: COLORS.ivory, border: `2px solid ${COLORS.border}` }}>
              <div style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 800, letterSpacing: '0.12em', color: COLORS.muted }}>{label.toUpperCase()}</div>
              <div style={{ fontFamily: FONTS.sans, fontSize: 18, fontWeight: 600, color: COLORS.muted, textDecoration: 'line-through' }}>{before}</div>
              <div style={{ fontFamily: FONTS.sans, fontSize: 21, fontWeight: 800 }}>→ {after}</div>
            </div>
          ))}
        </div>
      </div>
    </Slide>
  )
}

/* ------------------------------- Chapter 7 ------------------------------- */
const AfterScene: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const merge = spring({ frame: frame - 220, fps, config: APPLE_SPRING })
  return (
    <Slide chapterIndex={6} startFrame={startFrame} eyebrow="Discharge decoder · .ics reminders · Google sync" title={<>From visit notes to <span style={{ color: COLORS.emerald }}>next steps</span>.</>} subtitle="Visit notes highlight the words your doctor used and explain them in plain English. Add a 1-tap calendar reminder, then optionally merge local data when you sign in.">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 22, height: '100%' }}>
        <div style={{ ...card, padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span style={{ fontFamily: FONTS.mono, fontSize: 14, fontWeight: 800, letterSpacing: '0.12em', color: COLORS.emerald }}>AFTER THE VISIT</span>
          <span style={{ fontFamily: FONTS.sans, fontSize: 24, fontWeight: 800 }}>Discharge-to-Decoder</span>
          <div style={{ padding: '14px 16px', borderRadius: 18, backgroundColor: COLORS.ivory, border: `2px solid ${COLORS.border}`, fontFamily: FONTS.sans, fontSize: 19, fontWeight: 600, lineHeight: 1.35 }}>
            Diagnosis: <strong>Otitis media</strong>; <strong>febrile</strong> illness. Follow up if fever lasts.
          </div>
          {[
            ['Otitis Media', 'Middle ear infection — fluid and germs behind the eardrum.'],
            ['Febrile', 'Having a fever — usually 100.4°F (38°C) or higher.'],
          ].map(([term, meaning]) => (
            <div key={term} style={{ padding: '12px 16px', borderRadius: 16, backgroundColor: COLORS.emeraldSoft, border: '2px solid rgba(5,150,105,0.28)' }}>
              <div style={{ fontFamily: FONTS.sans, fontSize: 18, fontWeight: 800 }}><BookOpen size={17} color={COLORS.emerald} style={{ verticalAlign: 'middle', marginRight: 8 }} />{term}</div>
              <div style={{ fontFamily: FONTS.sans, fontSize: 16, fontWeight: 600, color: COLORS.muted, lineHeight: 1.3 }}>{meaning}</div>
            </div>
          ))}
        </div>
        <div style={{ ...card, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <span style={{ fontFamily: FONTS.mono, fontSize: 14, fontWeight: 800, letterSpacing: '0.12em', color: COLORS.coral }}>FOLLOW-UP REMINDER</span>
          <span style={{ fontFamily: FONTS.sans, fontSize: 24, fontWeight: 800 }}>1-tap .ics calendar file</span>
          <div style={{ padding: 20, borderRadius: 22, backgroundColor: COLORS.ivory, border: `2px solid ${COLORS.border}`, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, color: COLORS.muted }}>FOLLOW-UP DATE</span>
            <span style={{ fontFamily: FONTS.sans, fontSize: 28, fontWeight: 800 }}>Mar 14, 2027 · 2:00 PM</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginTop: 8, padding: '12px 18px', borderRadius: 999, backgroundColor: COLORS.ink, color: COLORS.ivory, fontFamily: FONTS.sans, fontSize: 19, fontWeight: 800 }}>
              <CalendarPlus size={20} /> Add to calendar (.ics)
            </span>
          </div>
          <div style={{ fontFamily: FONTS.sans, fontSize: 17, fontWeight: 600, color: COLORS.muted, lineHeight: 1.35 }}>
            Works with Apple Calendar, Google Calendar, and Outlook. Includes diagnosis and medication notes.
          </div>
        </div>
        <div style={{ ...card, padding: 24, display: 'flex', flexDirection: 'column', gap: 14, opacity: interpolate(merge, [0, 0.4], [0.35, 1], { extrapolateRight: 'clamp' }), transform: `translateY(${interpolate(merge, [0, 1], [22, 0])}px)` }}>
          <span style={{ fontFamily: FONTS.mono, fontSize: 14, fontWeight: 800, letterSpacing: '0.12em', color: COLORS.emerald }}>OPTIONAL ACCOUNT</span>
          <span style={{ fontFamily: FONTS.sans, fontSize: 24, fontWeight: 800 }}>Safe local → cloud merge</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {['Saved passes', 'Family profiles', 'Visit notes', 'Pinned questions'].map((item) => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 14px', borderRadius: 14, backgroundColor: COLORS.ivory, border: `2px solid ${COLORS.border}`, fontFamily: FONTS.sans, fontSize: 17, fontWeight: 700 }}>
                {item} <span style={{ color: COLORS.emerald, fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800 }}>KEEP EXISTING + ADD LOCAL</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 'auto', padding: '14px 16px', borderRadius: 18, backgroundColor: COLORS.emeraldSoft, border: '2px solid rgba(5,150,105,0.28)', fontFamily: FONTS.sans, fontSize: 17, fontWeight: 700, lineHeight: 1.32 }}>
            <strong>Guest Mode is default.</strong> Real Google OAuth runs only when Supabase env keys exist. Demo mode never fakes cloud sync.
          </div>
        </div>
      </div>
    </Slide>
  )
}

/* ------------------------------- Chapter 8 ------------------------------- */
const KitScene: React.FC<{ startFrame: number }> = ({ startFrame }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const end = spring({ frame: frame - 300, fps, config: APPLE_SPRING })
  return (
    <Slide chapterIndex={7} startFrame={startFrame} eyebrow="Clinic QR kit & closing" title={<>Print the waiting room. <span style={{ color: COLORS.emerald }}>Then walk in ready.</span></>} subtitle="/clinic-kit prints waiting-room QR tent cards with UTM tracking. No staff account or license needed.">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.05fr', gap: 26, height: '100%', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 18, justifyContent: 'center' }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 230, padding: '22px 18px', borderRadius: 26, backgroundColor: COLORS.white, border: `2px solid ${COLORS.border}`, boxShadow: '0 20px 44px rgba(17,24,39,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, transform: `rotate(${(i - 1) * 3}deg) translateY(${i === 1 ? -14 : 0}px) scale(${i === 1 ? 1.04 : 1}) scale(${interpolate(spring({ frame: frame - 20 - i * 12, fps, config: APPLE_SPRING }), [0, 1], [0.8, 1])})` }}>
              <BrandLogoMark size={40} />
              <span style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 800, letterSpacing: '0.14em', color: COLORS.coral }}>BEFORE YOUR VISIT</span>
              <span style={{ textAlign: 'center', fontFamily: FONTS.sans, fontSize: 21, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1 }}>Scan to build a 30-second Checkup Pass</span>
              <CrispQrSvg size={120} />
              <span style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 700, color: COLORS.muted }}>utm_source=clinic-kit</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, opacity: interpolate(end, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }), transform: `translateY(${interpolate(end, [0, 1], [28, 0])}px)` }}>
          <span style={{ fontFamily: FONTS.mono, fontSize: 16, fontWeight: 800, letterSpacing: '0.16em', color: COLORS.coral }}>PEDITALK V2</span>
          <div style={{ overflow: 'hidden' }}>
            <MaskedLine delay={310} distance={105} style={{ fontFamily: FONTS.sans, fontSize: 72, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1.0, color: COLORS.ink }}>
              Unlimited features
            </MaskedLine>
            <MaskedLine delay={320} distance={105} style={{ fontFamily: FONTS.sans, fontSize: 72, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1.0, color: COLORS.emerald }}>
              waiting for you.
            </MaskedLine>
          </div>
          <div style={{ fontFamily: FONTS.sans, fontSize: 27, fontWeight: 600, color: COLORS.muted, lineHeight: 1.3 }}>
            Same calm look, built for real visits. Free in any browser. Guest Mode first.
          </div>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <Pill tone="emerald"><Activity size={17} /> mypeditalk.com</Pill>
            <Pill tone="ink"><QrCode size={17} /> /clinic-kit</Pill>
          </div>
          <div style={{ marginTop: 6, padding: '14px 18px', borderRadius: 18, backgroundColor: COLORS.redSoft, border: '2px solid rgba(220,38,38,0.3)', fontFamily: FONTS.sans, fontSize: 17, fontWeight: 700, color: '#7F1D1D' }}>
            Educational visit-prep tool. Not medical advice or diagnosis. Emergencies = 911. No HIPAA or live EHR claim.
          </div>
        </div>
      </div>
    </Slide>
  )
}

const V2_SFX: SfxEvent[] = [
  { at: 10, sound: 'whoosh' },
  { at: 52, sound: 'pop', volume: 0.6 },
  { at: 25 * FPS + 12, sound: 'whoosh' },
  { at: 50 * FPS + 12, sound: 'whoosh' },
  { at: 80 * FPS + 12, sound: 'whoosh' },
  { at: 115 * FPS + 12, sound: 'whoosh' },
  { at: 150 * FPS + 12, sound: 'whoosh' },
  { at: 185 * FPS + 12, sound: 'whoosh' },
  { at: 215 * FPS + 12, sound: 'whoosh' },
  { at: 215 * FPS + 310, sound: 'pop', volume: 0.7 },
]

export const IntroducingPediTalkV2: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.ivory }}>
      <Series>
        <Series.Sequence durationInFrames={25 * FPS}><RevealScene startFrame={0} /></Series.Sequence>
        <Series.Sequence durationInFrames={25 * FPS}><TourScene startFrame={25 * FPS} /></Series.Sequence>
        <Series.Sequence durationInFrames={30 * FPS}><VitalsScene startFrame={50 * FPS} /></Series.Sequence>
        <Series.Sequence durationInFrames={35 * FPS}><PassScene startFrame={80 * FPS} /></Series.Sequence>
        <Series.Sequence durationInFrames={35 * FPS}><HandoffScene startFrame={115 * FPS} /></Series.Sequence>
        <Series.Sequence durationInFrames={35 * FPS}><VaultScene startFrame={150 * FPS} /></Series.Sequence>
        <Series.Sequence durationInFrames={30 * FPS}><AfterScene startFrame={185 * FPS} /></Series.Sequence>
        <Series.Sequence durationInFrames={25 * FPS}><KitScene startFrame={215 * FPS} /></Series.Sequence>
      </Series>
      <SfxTrack events={V2_SFX} />
    </AbsoluteFill>
  )
}

