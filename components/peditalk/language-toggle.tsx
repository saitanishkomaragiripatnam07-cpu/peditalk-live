'use client'

import { Languages } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function LanguageToggle({
  className,
  compact = false,
  dark = false,
}: {
  className?: string
  compact?: boolean
  dark?: boolean
}) {
  const { lang, setLang } = useLang()
  return (
    <div
      className={cn(
        'flex items-center overflow-hidden rounded-full border-2 text-[11px] font-extrabold',
        dark ? 'border-white/25 bg-white/10 text-white' : 'border-border bg-card text-foreground',
        className,
      )}
      role="group"
      aria-label="Language: English or Spanish"
    >
      {!compact && (
        <span className={cn('pl-2.5 pr-1', dark ? 'text-white/70' : 'text-muted-foreground')} aria-hidden="true">
          <Languages className="size-3.5" />
        </span>
      )}
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={cn(
          'px-2.5 py-1.5 leading-none transition-colors',
          lang === 'en'
            ? dark
              ? 'bg-white text-foreground'
              : 'bg-primary text-primary-foreground'
            : dark
              ? 'text-white/80 hover:text-white'
              : 'text-muted-foreground hover:text-foreground',
        )}
      >
        EN
      </button>
      <span className={dark ? 'text-white/35' : 'text-muted-foreground/45'} aria-hidden="true">
        |
      </span>
      <button
        type="button"
        onClick={() => setLang('es')}
        aria-pressed={lang === 'es'}
        className={cn(
          'px-2.5 py-1.5 leading-none transition-colors',
          lang === 'es'
            ? dark
              ? 'bg-emerald-400 text-foreground'
              : 'bg-primary text-primary-foreground'
            : dark
              ? 'text-white/80 hover:text-white'
              : 'text-muted-foreground hover:text-foreground',
        )}
      >
        ES
      </button>
    </div>
  )
}
