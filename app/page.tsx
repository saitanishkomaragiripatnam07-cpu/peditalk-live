import { Suspense } from 'react'
import { ArrowUp } from 'lucide-react'
import { AppShell } from '@/components/peditalk/app-shell'
import { BodyGuide } from '@/components/peditalk/body-guide'
import { CaseChallenge } from '@/components/peditalk/case-challenge'
import { CheckupStepper } from '@/components/peditalk/checkup-stepper'
import { Decoder } from '@/components/peditalk/decoder'
import { Hero } from '@/components/peditalk/hero'
import { Newsletter } from '@/components/peditalk/newsletter'
import { Playbook } from '@/components/peditalk/playbook'
import { Reveal, SectionHeading } from '@/components/peditalk/reveal'
import { SavedPasses } from '@/components/peditalk/saved-passes'
import { ScrollProgress } from '@/components/peditalk/scroll-progress'
import { SiteFooter } from '@/components/peditalk/site-footer'
import { SiteHeader } from '@/components/peditalk/site-header'
import { VitalsCard } from '@/components/peditalk/vitals-card'

function PediTalkApp() {
  return (
    <div id="top" className="min-h-screen">
      <ScrollProgress />
      <SiteHeader />
      <main>
        <Hero />

        <section id="pass" className="scroll-mt-28 px-4 py-16 sm:px-5 md:scroll-mt-24 lg:py-24">
          <SectionHeading eyebrow="Personalized · 30 seconds" title="Build Your Checkup Pass" />
          <Reveal>
            <CheckupStepper />
          </Reveal>
        </section>

        <section id="guide" className="scroll-mt-28 px-4 py-16 sm:px-5 md:scroll-mt-24 lg:py-24">
          <SectionHeading eyebrow="Tap to explore" title="Tap-to-Explore Body & Wellness Guide" />
          <Reveal>
            <BodyGuide />
          </Reveal>
        </section>

        <section
          id="vitals"
          className="scroll-mt-28 border-y border-border bg-secondary/40 px-4 py-16 sm:px-5 md:scroll-mt-24 lg:py-24"
        >
          <SectionHeading eyebrow="Interactive benchmarks" title="AAP Normal Pediatric Vitals & Sleep Benchmarks" />
          <Reveal>
            <VitalsCard />
          </Reveal>
        </section>

        <section id="quiz" className="scroll-mt-28 px-4 py-16 sm:px-5 md:scroll-mt-24 lg:py-24">
          <SectionHeading eyebrow="5-question quiz" title="Teen & Pre-Med Case Challenge" />
          <Reveal>
            <CaseChallenge />
          </Reveal>
        </section>

        <section id="playbook" className="scroll-mt-28 px-4 pb-16 sm:px-5 md:scroll-mt-24 lg:pb-24">
          <SectionHeading eyebrow="Checkup guide" title="15-Minute Checkup Playbook" />
          <Reveal>
            <Playbook />
          </Reveal>
        </section>

        <section id="decoder" className="scroll-mt-28 px-4 pb-16 sm:px-5 md:scroll-mt-24 lg:pb-24">
          <SectionHeading eyebrow="Plain-English decoder" title="Heard a word you didn’t get?" />
          <Reveal>
            <Decoder />
          </Reveal>
        </section>

        <section
          id="saved"
          className="scroll-mt-28 border-t border-border bg-secondary/40 px-4 py-16 sm:px-5 md:scroll-mt-24 lg:py-24"
        >
          <SectionHeading eyebrow="My wallet" title="Saved Passes" />
          <Reveal>
            <SavedPasses />
          </Reveal>
        </section>

        <section className="px-4 pt-16 sm:px-5 lg:pt-24">
          <Reveal className="mx-auto flex max-w-4xl flex-col items-center gap-6 rounded-[2.5rem] bg-primary px-6 py-14 text-center text-primary-foreground shadow-2xl shadow-primary/30 sm:py-20">
            <h2 className="max-w-2xl text-balance text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Walk into your next visit with clarity — free on any browser.
            </h2>
            <a
              href="#pass"
              className="flex h-14 items-center gap-2 rounded-full bg-background px-7 text-base font-semibold text-foreground transition-transform hover:-translate-y-0.5 active:scale-95"
            >
              Start a pass
              <ArrowUp className="size-4" aria-hidden="true" />
            </a>
          </Reveal>
        </section>

        <section id="digest" className="scroll-mt-28 px-4 py-16 sm:px-5 lg:py-20">
          <Reveal>
            <Newsletter />
          </Reveal>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <AppShell>
        <PediTalkApp />
      </AppShell>
    </Suspense>
  )
}
