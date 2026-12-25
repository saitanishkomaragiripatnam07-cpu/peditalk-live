'use client'

import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUp, Camera, Languages } from 'lucide-react'
import { useFamilyProfiles } from '@/lib/family-profiles'
import { UI } from '@/lib/spanish'
import { UrgentCareCard } from './urgent-care-card'
import { NavigationProvider, TRANSITION_MS, useAppNav } from './navigation-context'
import { SiteHeader } from './site-header'
import { Hero } from './hero'
import { AccountButton } from './account-button'
import { PhotoVaultView } from './photo-vault-view'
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
import { TourOverlay } from './tour-overlay'
import { useLang, b } from '@/lib/i18n'
import { completeOAuthCallback } from '@/lib/session'
import { X } from 'lucide-react'

const pillars = [
  {
    step: '01',
    en: {
      title: 'Multiple + Custom Symptoms',
      body: 'Pick every category that fits and add any unlisted issue as a custom chip — never squeezed into one box.',
    },
    es: {
      title: 'Varios síntomas + personalizados',
      body: 'Elige todas las categorías que correspondan y agrega cualquier problema no listado como una etiqueta.',
    },
  },
  {
    step: '02',
    en: {
      title: 'Clinical Context Doctors Need',
      body: 'Timeline, pattern, triggers, temp, meds tried, known allergies, weight for dosing, and a safety-flag check.',
    },
    es: {
      title: 'Contexto clínico para el médico',
      body: 'Tiempo, patrón, desencadenantes, temperatura, medicamentos probados, alergias, peso y verificación de seguridad.',
    },
  },
  {
    step: '03',
    en: {
      title: 'Urgency-Coded Printout & QR',
      body: 'Print a crisp 1-page clinic handout with a bold color-coded urgency banner, or share a clutter-free summary link.',
    },
    es: {
      title: 'Hoja imprimible con QR y urgencia',
      body: 'Imprime una hoja clínica de 1 página con urgencia codificada por color o comparte un enlace limpio.',
    },
  },
]

function FamilyTools() {
  const { navigate } = useAppNav()
  const { profiles } = useFamilyProfiles()
  const { lang } = useLang()
  const [previewLang, setPreviewLang] = useState<'en' | 'es'>('en')
  const [careOpen, setCareOpen] = useState(false)

  const cardClass =
    'flex h-full flex-col gap-3 rounded-[1.75rem] border border-border bg-card p-5 shadow-sm'
  const actionClass =
    'mt-auto flex h-10 items-center justify-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-bold text-background transition-transform hover:-translate-y-0.5 active:scale-95'

  return (
    <section id="family-tools" aria-label="Family and care tools" className="px-4 pb-6 pt-2 sm:px-5">
      <div className="mx-auto flex max-w-6xl flex-col gap-4">
        <div className="flex flex-col items-center text-center">
          <h2 className="text-balance text-2xl font-extrabold tracking-tight sm:text-3xl">
            {b(lang, 'Four tools you can use right now', 'Cuatro herramientas listas para usar')}
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Reveal className={cardClass}>
            <h3 className="text-base font-extrabold tracking-tight">
              {b(lang, 'Multi-Child Family Profiles', 'Perfiles familiares')}
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {b(
                lang,
                'Save each child’s age, weight (lbs + kg), allergies, and conditions. Tap a profile to autofill the pass.',
                'Guarda edad, peso (libras + kg), alergias y condiciones de cada niño. Toca un perfil para llenar el pase.',
              )}
            </p>
            {profiles.length > 0 && (
              <p className="text-xs font-bold text-primary">
                {lang === 'es'
                  ? `${profiles.length} perfil${profiles.length === 1 ? '' : 'es'}: ${profiles.map((p) => p.name).join(', ')}`
                  : `${profiles.length} profile${profiles.length === 1 ? '' : 's'} saved: ${profiles.map((p) => p.name).join(', ')}`}
              </p>
            )}
            <button type="button" onClick={() => navigate('pass')} className={actionClass}>
              {b(lang, 'Open family profiles', 'Abrir perfiles')}
            </button>
          </Reveal>

          <Reveal className={cardClass}>
            <h3 className="text-base font-extrabold tracking-tight">
              {b(lang, 'EN | ES Pass Translator', 'Traductor de pase EN | ES')}
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {b(
                lang,
                'Switch a medical pass or SBAR script to Spanish for the exam room.',
                'Cambia un pase o guion SBAR al español para el consultorio.',
              )}
            </p>
            <div className="rounded-xl bg-secondary/50 p-3">
              <div
                className="mb-2 flex w-fit items-center overflow-hidden rounded-full border border-border bg-card text-[10px] font-extrabold"
                role="group"
                aria-label="Preview pass language"
              >
                <button
                  type="button"
                  onClick={() => setPreviewLang('en')}
                  aria-pressed={previewLang === 'en'}
                  className={previewLang === 'en' ? 'bg-foreground px-2.5 py-1 text-background' : 'px-2.5 py-1 text-muted-foreground'}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewLang('es')}
                  aria-pressed={previewLang === 'es'}
                  className={previewLang === 'es' ? 'bg-primary px-2.5 py-1 text-primary-foreground' : 'px-2.5 py-1 text-muted-foreground'}
                >
                  ES
                </button>
              </div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-coral">
                {previewLang === 'es' ? 'URGENCIA ALTA' : 'HIGH URGENCY'}
              </p>
              <p className="text-xs font-semibold leading-snug">{UI[previewLang].priorityQuestion}</p>
            </div>
            <button type="button" onClick={() => navigate('pass')} className={actionClass}>
              {b(lang, 'Build a bilingual pass', 'Crear un pase bilingüe')}
            </button>
          </Reveal>

          <Reveal className={cardClass}>
            <h3 className="text-base font-extrabold tracking-tight">
              {b(lang, 'Urgent Care & Nurse Line Finder', 'Urgencias y línea de enfermería')}
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {b(
                lang,
                'Find a pediatric urgent care near you by ZIP or location, and check the nurse-line checklist.',
                'Encuentra urgencias pediátricas por código postal o ubicación y revisa la lista para la línea de enfermería.',
              )}
            </p>
            <button
              type="button"
              onClick={() => setCareOpen((value) => !value)}
              aria-expanded={careOpen}
              className={actionClass}
            >
              {careOpen ? b(lang, 'Hide care finder', 'Ocultar buscador') : b(lang, 'Find care now', 'Buscar atención')}
            </button>
          </Reveal>

          <Reveal className={cardClass}>
            <h3 className="text-base font-extrabold tracking-tight">
              {b(lang, 'After the Visit Tracker', 'Seguimiento después de la visita')}
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {b(
                lang,
                'Log the diagnosis, prescribed meds and dosing, and the follow-up date on every saved pass.',
                'Anota el diagnóstico, los medicamentos indicados y la fecha de seguimiento en cada pase guardado.',
              )}
            </p>
            <button type="button" onClick={() => navigate('wallet')} className={actionClass}>
              {b(lang, 'Open wallet', 'Abrir billetera')}
            </button>
          </Reveal>
        </div>

        {careOpen && (
          <Reveal className="mx-auto w-full max-w-2xl">
            <UrgentCareCard />
          </Reveal>
        )}
      </div>
    </section>
  )
}

function HomeView() {
  const { navigate } = useAppNav()
  const { lang } = useLang()
  return (
    <div>
      <Hero />

      <FamilyTools />

      {/* Crisp 3-pillar editorial value strip */}
      <section aria-label="How PediTalk works" className="px-4 pb-6 pt-2 sm:px-5">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3">
          {pillars.map(({ step, en, es }) => (
            <Reveal
              key={step}
              className="flex flex-col gap-3 rounded-[1.75rem] border border-border bg-card p-6 shadow-sm"
            >
              <span className="font-mono text-xs font-bold text-coral">{step}</span>
              <h2 className="text-lg font-extrabold tracking-tight">{b(lang, en.title, es.title)}</h2>
              <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
                {b(lang, en.body, es.body)}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-4 pt-10 sm:px-5 lg:pt-16">
        <Reveal className="mx-auto flex max-w-4xl flex-col items-center gap-6 rounded-[2.5rem] bg-primary px-6 py-14 text-center text-primary-foreground shadow-2xl shadow-primary/30 sm:py-20">
          <h2 className="max-w-2xl text-balance text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            {b(
              lang,
              'Walk into your next visit with clarity — free on any browser.',
              'Entra a tu próxima consulta con claridad — gratis en cualquier navegador.',
            )}
          </h2>
          <button
            type="button"
            onClick={() => navigate('pass')}
            className="flex h-14 items-center gap-2 rounded-full bg-background px-7 text-base font-semibold text-foreground transition-transform hover:-translate-y-0.5 active:scale-95"
          >
            {b(lang, 'Start a pass', 'Crear un pase')}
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
  const { lang } = useLang()
  const { navigate } = useAppNav()
  return (
    <section className="min-h-[72vh] px-4 pb-16 pt-4 sm:px-5 lg:pt-8">
      <SectionHeading title={b(lang, 'Build Your Detailed Checkup Pass', 'Crea tu pase detallado de consulta')} />
      <Reveal className="mx-auto mb-6 flex w-full max-w-xl flex-col items-center gap-2.5 rounded-[1.75rem] border border-border bg-card/70 px-5 py-4 text-center">
        <p className="text-sm font-semibold">
          {b(lang, 'Have a photo of a rash, throat, or injury?', '¿Tienes una foto de un sarpullido, la garganta o una lesión?')}
        </p>
        <button
          type="button"
          onClick={() => navigate('vault')}
          className="flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-bold hover:bg-secondary"
        >
          <Camera className="size-3.5 text-primary" aria-hidden="true" />
          {b(lang, 'Open Photo Vault', 'Abrir fotos de la visita')}
        </button>
      </Reveal>
      <Reveal>
        <div id="tour-print">
          <CheckupStepper />
        </div>
      </Reveal>
    </section>
  )
}

function LearnView() {
  const { lang } = useLang()
  return (
    <>
      <section className="min-h-[60vh] px-4 pb-16 pt-4 sm:px-5 lg:pt-8">
        <SectionHeading title={b(lang, 'Tap-to-Explore Body & Wellness Guide', 'Guía del cuerpo y bienestar')} />
        <Reveal>
          <BodyGuide />
        </Reveal>
      </section>
      <section id="decoder" className="border-t border-border px-4 pb-16 pt-14 sm:px-5 lg:pb-24">
        <SectionHeading title={b(lang, 'Heard a word you didn’t get?', '¿Escuchaste una palabra que no entendiste?')} />
        <Reveal>
          <Decoder />
        </Reveal>
      </section>
      <section className="border-t border-border px-4 pb-24 pt-14 sm:px-5">
        <SectionHeading title={b(lang, 'Teen & Pre-Med Case Challenge', 'Reto de casos para adolescentes y pre-medicina')} />
        <Reveal>
          <CaseChallenge />
        </Reveal>
      </section>
    </>
  )
}

function CareView() {
  const { lang } = useLang()
  return (
    <>
      <section id="tour-vitals" className="min-h-[60vh] scroll-mt-24 px-4 pb-16 pt-4 sm:px-5 lg:pt-8">
        <SectionHeading title={b(lang, 'AAP Normal Pediatric Vitals & Sleep Benchmarks', 'Signos vitales y sueño pediátricos (referencia AAP)')} />
        <Reveal>
          <VitalsCard />
        </Reveal>
      </section>
      <section className="border-t border-border px-4 pb-24 pt-12 sm:px-5">
        <div className="mx-auto max-w-2xl">
          <SectionHeading title={b(lang, 'Need care now?', '¿Necesitas atención ahora?')} />
          <Reveal>
            <UrgentCareCard />
          </Reveal>
        </div>
      </section>
    </>
  )
}

function WalletView() {
  const { lang } = useLang()
  return (
    <>
      <section className="min-h-[60vh] px-4 pb-12 pt-4 sm:px-5 lg:pt-8">
        <SectionHeading title={b(lang, 'Saved Passes', 'Pases guardados')} />
        <Reveal>
          <div
            id="tour-sync"
            className="mx-auto mb-6 flex w-full max-w-6xl flex-col gap-3 rounded-[1.75rem] border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5"
          >
            <div>
              <p className="text-sm font-extrabold">{b(lang, 'Save your progress', 'Guarda tu progreso')}</p>
              <p className="mt-0.5 max-w-2xl text-xs leading-relaxed text-muted-foreground">
                {b(
                  lang,
                  'Guest Mode keeps everything on this device. Signing in is optional and merges local passes, profiles, notes, and pinned questions without overwriting existing records.',
                  'El modo invitado guarda todo en este dispositivo. Iniciar sesión es opcional y combina pases, perfiles, notas y preguntas sin sobrescribir registros existentes.',
                )}
              </p>
            </div>
            <AccountButton alwaysShowLabel />
          </div>
        </Reveal>
        <Reveal>
          <SavedPasses />
        </Reveal>
      </section>
      <section className="border-t border-border px-4 pb-24 pt-12 sm:px-5">
        <SectionHeading title={b(lang, '15-Minute Checkup Playbook', 'Guía de consulta de 15 minutos')} />
        <Reveal>
          <Playbook />
        </Reveal>
      </section>
    </>
  )
}

function WorkspaceInner() {
  const { view } = useAppNav()
  const reduce = useReducedMotion()
  const [fading, setFading] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  // Finish a real Supabase Google OAuth redirect when the URL carries tokens.
  useEffect(() => {
    const hasAuthParams =
      window.location.hash.includes('access_token=') ||
      window.location.search.includes('auth=callback') ||
      window.location.hash.includes('error_description=')
    if (!hasAuthParams) return
    let cancelled = false
    completeOAuthCallback().then((problem) => {
      if (!cancelled && problem) setAuthError(problem)
    })
    return () => {
      cancelled = true
    }
  }, [])

  // Crisp 150ms crossfade on view changes; instant for prefers-reduced-motion.
  useEffect(() => {
    if (reduce) {
      setFading(false)
      return
    }
    setFading(true)
    const id = window.setTimeout(() => setFading(false), Math.min(80, TRANSITION_MS))
    return () => window.clearTimeout(id)
  }, [view, reduce])

  return (
    <div id="top" className="min-h-screen pb-20 lg:pb-0">
      <ScrollProgress />
      <SiteHeader />
      {authError && (
        <div role="alert" className="mx-auto mt-3 flex max-w-3xl items-start justify-between gap-3 rounded-2xl bg-red-50 px-4 py-3 text-xs font-bold text-red-900 ring-1 ring-red-500/30">
          <span>{authError}</span>
          <button type="button" onClick={() => setAuthError(null)} aria-label="Dismiss sign-in message">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
      <motion.main
        animate={{ opacity: fading ? 0.45 : 1 }}
        transition={{ duration: reduce ? 0 : TRANSITION_MS / 1000, ease: 'easeOut' }}
      >
        {/* Views stay mounted so drafts, pinned questions, and imports persist across tabs */}
        <div hidden={view !== 'home'} data-active={view === 'home' ? 'true' : 'false'} className={view === 'home' ? 'transition-all duration-200 ease-out opacity-100 translate-y-0' : 'transition-all duration-200 ease-out opacity-0 translate-y-1 pointer-events-none'}>
          <HomeView />
        </div>
        <div hidden={view !== 'pass'} data-active={view === 'pass' ? 'true' : 'false'} className={view === 'pass' ? 'transition-all duration-200 ease-out opacity-100 translate-y-0' : 'transition-all duration-200 ease-out opacity-0 translate-y-1 pointer-events-none'}>
          <PassView />
        </div>
        <div hidden={view !== 'vault'} data-active={view === 'vault' ? 'true' : 'false'} className={view === 'vault' ? 'transition-all duration-200 ease-out opacity-100 translate-y-0' : 'transition-all duration-200 ease-out opacity-0 translate-y-1 pointer-events-none'}>
          <PhotoVaultView />
        </div>
        <div hidden={view !== 'learn'} data-active={view === 'learn' ? 'true' : 'false'} className={view === 'learn' ? 'transition-all duration-200 ease-out opacity-100 translate-y-0' : 'transition-all duration-200 ease-out opacity-0 translate-y-1 pointer-events-none'}>
          <LearnView />
        </div>
        <div hidden={view !== 'care'} data-active={view === 'care' ? 'true' : 'false'} className={view === 'care' ? 'transition-all duration-200 ease-out opacity-100 translate-y-0' : 'transition-all duration-200 ease-out opacity-0 translate-y-1 pointer-events-none'}>
          <CareView />
        </div>
        <div hidden={view !== 'wallet'} data-active={view === 'wallet' ? 'true' : 'false'} className={view === 'wallet' ? 'transition-all duration-200 ease-out opacity-100 translate-y-0' : 'transition-all duration-200 ease-out opacity-0 translate-y-1 pointer-events-none'}>
          <WalletView />
        </div>
      </motion.main>
      <SiteFooter />
      <TourOverlay />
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
