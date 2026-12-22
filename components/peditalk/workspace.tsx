'use client'

import { ArrowUp, ClipboardCheck, ListPlus, Printer } from 'lucide-react'
import { NavigationProvider, useAppNav } from './navigation-context'
import { SiteHeader } from './site-header'
import { Hero } from './hero'
import { BodyGuide } from './body-guide'
import { CaseChallenge } from './case-challenge'
import { CheckupStepper } from './checkup-stepper'
import { Decoder } from './decoder'
import { Newsletter } from './newsletter'
import { Playbook } from './playbook'
import { Reveal, SectionHeading } from './reveal'
import { SavedPasses } from './saved-passes'
import { ScrollProgress } from './scroll-progress'
import { SiteFooter } from './site-footer'
import { VitalsCard } from './vitals-card'

const pillars = [
  {
    icon: ListPlus,
    step: '01',
    title: 'Multiple + Custom Symptoms',
    body: 'Pick every category that fits and add any unlisted issue as a custom chip — never squeezed into one box.',
  },
  {
    icon: ClipboardCheck,
    step: '02',
    title: 'Clinical Context Doctors Need',
    body: 'Timeline, pattern, triggers, temp, meds tried, known allergies, weight for dosing, and a safety-flag check.',
  },
  {
    icon: Printer,
    step: '03',
    title: 'Urgency-Coded Printout & QR',
    body: 'Print a crisp 1-page clinic handout with a bold color-coded urgency banner, or share a clutter-free summary link.',
  },
]

function HomeView() {
  const { navigate } = useAppNav()
  return (
    <div>
      <Hero />

      {/* Crisp 3-pillar editorial value strip */}
      <section aria-label="How PediTalk works" className="px-4 pb-6 pt-2 sm:px-5">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3">
          {pillars.map(({ icon: Icon, step, title, body }) => (
            <Reveal
              key={step}
              className="flex flex-col gap-3 rounded-[1.75rem] border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs font-bold text-coral">{step}</span>
              </div>
              <h2 className="text-lg font-extrabold tracking-tight">{title}</h2>
              <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-4 pt-10 sm:px-5 lg:pt-16">
        <Reveal className="mx-auto flex max-w-4xl flex-col items-center gap-6 rounded-[2.5rem] bg-primary px-6 py-14 text-center text-primary-foreground shadow-2xl shadow-primary/30 sm:py-20">
          <h2 className="max-w-2xl text-balance text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Walk into your next visit with clarity — free on any browser.
          </h2>
          <button
            type="button"
            onClick={() => navigate('pass')}
            className="flex h-14 items-center gap-2 rounded-full bg-background px-7 text-base font-semibold text-foreground transition-transform hover:-translate-y-0.5 active:scale-95"
          >
            Start a pass
            <ArrowUp className="size-4" aria-hidden="true" />
          </button>
        </Reveal>
      </section>

      <section id="digest" className="px-4 py-16 sm:px-5 lg:py-20">
        <Reveal>
          <Newsletter />
        </Reveal>
      </section>
    </div>
  )
}

function PassView() {
  return (
    <section className="min-h-[72vh] px-4 pb-16 pt-4 sm:px-5 lg:pt-8">
      <SectionHeading eyebrow="4-step clinical intake" title="Build Your Detailed Checkup Pass" />
      <Reveal>
        <CheckupStepper />
      </Reveal>
    </section>
  )
}

function GuideView() {
  return (
    <>
      <section className="min-h-[72vh] px-4 pb-16 pt-4 sm:px-5 lg:pt-8">
        <SectionHeading eyebrow="Tap to explore" title="Tap-to-Explore Body & Wellness Guide" />
        <Reveal>
          <BodyGuide />
        </Reveal>
      </section>
      <section id="decoder" className="border-t border-border px-4 pb-16 pt-14 sm:px-5 lg:pb-24">
        <SectionHeading eyebrow="Plain-English decoder" title="Heard a word you didn’t get?" />
        <Reveal>
          <Decoder />
        </Reveal>
      </section>
    </>
  )
}

function VitalsView() {
  return (
    <section className="min-h-[72vh] px-4 pb-16 pt-4 sm:px-5 lg:pt-8">
      <SectionHeading eyebrow="Interactive benchmarks" title="AAP Normal Pediatric Vitals & Sleep Benchmarks" />
      <Reveal>
        <VitalsCard />
      </Reveal>
    </section>
  )
}

function QuizView() {
  return (
    <section className="min-h-[72vh] px-4 pb-16 pt-4 sm:px-5 lg:pt-8">
      <SectionHeading eyebrow="Clinical reasoning simulator" title="Teen & Pre-Med Case Challenge" />
      <Reveal>
        <CaseChallenge />
      </Reveal>
    </section>
  )
}

function PlaybookView() {
  return (
    <section className="min-h-[72vh] px-4 pb-16 pt-4 sm:px-5 lg:pt-8">
      <SectionHeading eyebrow="Visit companion" title="15-Minute Checkup Playbook" />
      <Reveal>
        <Playbook />
      </Reveal>
    </section>
  )
}

function SavedView() {
  return (
    <section className="min-h-[72vh] px-4 pb-16 pt-4 sm:px-5 lg:pt-8">
      <SectionHeading eyebrow="My wallet" title="Saved Passes" />
      <Reveal>
        <SavedPasses />
      </Reveal>
    </section>
  )
}

function WorkspaceInner() {
  const { view } = useAppNav()
  return (
    <div id="top" className="min-h-screen">
      <ScrollProgress />
      <SiteHeader />
      <main>
        {/* Views stay mounted so drafts, pinned questions, and imports persist across tabs */}
        <div hidden={view !== 'home'}>
          <HomeView />
        </div>
        <div hidden={view !== 'pass'}>
          <PassView />
        </div>
        <div hidden={view !== 'guide'}>
          <GuideView />
        </div>
        <div hidden={view !== 'vitals'}>
          <VitalsView />
        </div>
        <div hidden={view !== 'quiz'}>
          <QuizView />
        </div>
        <div hidden={view !== 'playbook'}>
          <PlaybookView />
        </div>
        <div hidden={view !== 'saved'}>
          <SavedView />
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

export function PediTalkWorkspace() {
  return (
    <NavigationProvider>
      <WorkspaceInner />
    </NavigationProvider>
  )
}
