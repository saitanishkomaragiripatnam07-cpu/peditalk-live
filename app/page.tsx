import { Suspense } from 'react'
import { ArrowUp, ClipboardCheck, ListPlus, Printer } from 'lucide-react'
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

        {/* Crisp 3-pillar editorial value strip */}
        <section aria-label="How PediTalk works" className="px-4 pb-6 pt-2 sm:px-5">
          <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3">
            {[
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
            ].map(({ icon: Icon, step, title, body }) => (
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

        <section id="pass" className="scroll-mt-28 px-4 py-16 sm:px-5 md:scroll-mt-24 lg:py-20">
          <SectionHeading eyebrow="4-step clinical intake" title="Build Your Detailed Checkup Pass" />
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
