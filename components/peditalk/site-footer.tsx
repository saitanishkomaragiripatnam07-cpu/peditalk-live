'use client'

import { Info, QrCode, ShieldCheck } from 'lucide-react'
import { FounderAdmin } from './founder-admin'
import { Logo } from './logo'
import { useLang, b } from '@/lib/i18n'

export function SiteFooter() {
  const { lang } = useLang()
  return (
    <footer className="no-print border-t border-border bg-[#F8FAFC] px-5 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col items-center gap-3 md:items-start">
          <Logo />
          <FounderAdmin />
          <a
            href="/clinic-kit"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary underline-offset-2 hover:underline"
          >
            <QrCode className="size-3.5" aria-hidden="true" />
            {b(lang, 'Clinic waiting-room QR kit', 'Kit de códigos QR para clínicas')}
          </a>
        </div>
        <div className="flex max-w-xl flex-col gap-2.5">
          <p className="flex items-start gap-2 text-pretty text-sm leading-relaxed text-[#475569]">
            <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-foreground">
                {b(lang, 'Educational and organizational tool only.', 'Solo herramienta educativa y de organización.')}
              </strong>{' '}
              {b(
                lang,
                'PediTalk does not provide medical advice, diagnosis, or treatment. Always talk with your pediatrician, and in an emergency call 911. PediTalk is not a HIPAA-certified portal and does not connect to a live EHR.',
                'PediTalk no da consejos médicos, diagnóstico ni tratamiento. Habla siempre con tu pediatra y, en una emergencia, llama al 911. PediTalk no es un portal certificado por HIPAA ni se conecta a un expediente clínico electrónico.',
              )}
            </span>
          </p>
          <p className="flex items-start gap-2 text-xs leading-relaxed text-[#475569]">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>
              {b(
                lang,
                'What stays local: passes, family profiles, visit notes, photos, pinned questions, and clinic handoff links stay in this browser. What syncs: only if you choose to sign in with Google when cloud auth is configured, your local records are merged into your account without overwriting existing ones.',
                'Qué queda local: pases, perfiles familiares, notas de visita, fotos, preguntas fijadas y enlaces de entrega quedan en este navegador. Qué se sincroniza: solo si eliges iniciar sesión con Google cuando la autenticación en la nube está configurada, tus registros locales se combinan con tu cuenta sin sobrescribir los existentes.',
              )}
            </span>
          </p>
        </div>
        <p className="font-mono text-xs text-muted-foreground">{'© 2026 PediTalk'}</p>
      </div>
    </footer>
  )
}
