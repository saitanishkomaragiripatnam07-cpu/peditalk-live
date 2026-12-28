'use client'

import { useState } from 'react'
import { Building2, HeartHandshake, PlayCircle, Volume2, VolumeX } from 'lucide-react'
import { useAppNav } from './navigation-context'
import { SpecialtyDirectory } from './specialty-directory'
import { useV3Settings } from '@/lib/v3-settings'
import { useSpecialtyPacks } from '@/lib/specialty-packs'
import { makeSamplePass } from '@/lib/sample-pass'
import { b, useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/** Calm clinical header that replaces the promotional top banner. */
export function ClinicalHeader() {
  const { lang } = useLang()
  const { navigate, importToPass } = useAppNav()
  const { settings, update } = useV3Settings()
  const { all } = useSpecialtyPacks()
  const [directoryOpen, setDirectoryOpen] = useState(false)

  const activeSpecialty = all.find((item) => item.id === settings.specialtyId) ?? null

  const toggleDemo = () => {
    const next = !settings.demoMode
    update({ demoMode: next })
    if (next) {
      importToPass({ fullPass: makeSamplePass(), step: 3 }, { navigate: false })
    }
  }

  return (
    <section
      aria-label="CareSuite clinical header"
      className="mx-auto mt-4 w-full max-w-6xl px-4 sm:px-5"
    >
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card/80 px-4 py-3.5 shadow-sm backdrop-blur-sm sm:px-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
              PediTalk CareSuite
            </p>
            <h2 className="text-base font-bold tracking-tight">
              {b(lang, 'Visit preparation workspace', 'Espacio de preparación de visita')}
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {b(
                lang,
                'Plain-language visit notes for families and care teams. Saved on this device.',
                'Notas de visita en lenguaje claro para familias y equipos de salud. Guardado en este dispositivo.',
              )}
            </p>
          </div>

          <div
            className="flex items-center overflow-hidden rounded-full border border-border bg-background text-xs font-bold"
            role="group"
            aria-label={b(lang, 'Display mode', 'Modo de pantalla')}
          >
            <button
              type="button"
              onClick={() => update({ mode: 'simple' })}
              aria-pressed={settings.mode === 'simple'}
              className={cn(
                'h-9 px-3.5 transition-colors',
                settings.mode === 'simple' ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {b(lang, 'Simple', 'Simple')}
            </button>
            <button
              type="button"
              onClick={() => update({ mode: 'clinician' })}
              aria-pressed={settings.mode === 'clinician'}
              className={cn(
                'h-9 px-3.5 transition-colors',
                settings.mode === 'clinician' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {b(lang, 'Clinician', 'Clínico')}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDirectoryOpen(true)}
            className="flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-bold hover:bg-secondary"
          >
            <Building2 className="size-3.5 text-primary" aria-hidden="true" />
            {activeSpecialty
              ? activeSpecialty.name
              : b(lang, 'Specialty directory', 'Directorio de especialidades')}
          </button>

          <button
            type="button"
            onClick={toggleDemo}
            aria-pressed={settings.demoMode}
            className={cn(
              'flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors',
              settings.demoMode
                ? 'border-coral bg-coral/15 text-foreground'
                : 'border-border bg-background hover:bg-secondary',
            )}
          >
            <PlayCircle className="size-3.5 text-coral" aria-hidden="true" />
            {settings.demoMode ? b(lang, 'Demo Mode on', 'Modo demo activo') : b(lang, 'Demo Mode', 'Modo demo')}
          </button>

          <button
            type="button"
            onClick={() => update({ guideBuddy: !settings.guideBuddy })}
            aria-pressed={settings.guideBuddy}
            className={cn(
              'flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors',
              settings.guideBuddy
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-background hover:bg-secondary',
            )}
          >
            {settings.guideBuddy ? (
              <Volume2 className="size-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="size-3.5" aria-hidden="true" />
            )}
            {settings.guideBuddy ? b(lang, 'Guide Buddy on', 'Guía activa') : b(lang, 'Guide Buddy', 'Guía')}
          </button>

          <button
            type="button"
            onClick={() => navigate('pass')}
            className="flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-bold hover:bg-secondary"
          >
            <HeartHandshake className="size-3.5 text-primary" aria-hidden="true" />
            {b(lang, 'Start visit notes', 'Crear notas de visita')}
          </button>

          <span className="ml-auto font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            {settings.mode === 'clinician'
              ? b(lang, 'Clinician view', 'Vista clínica')
              : b(lang, 'Simple view', 'Vista simple')}
          </span>
        </div>

        {settings.demoMode && (
          <p
            role="status"
            className="rounded-xl bg-coral/10 px-3.5 py-2 text-xs font-semibold text-foreground ring-1 ring-coral/30"
          >
            {b(
              lang,
              'Demo Mode is on. Sample data is loaded. Turn Demo Mode off to return to your own draft.',
              'El modo demo está activo. Se cargaron datos de ejemplo. Apágalo para volver a tu borrador.',
            )}
          </p>
        )}
      </div>

      <SpecialtyDirectory open={directoryOpen} onClose={() => setDirectoryOpen(false)} />
    </section>
  )
}
