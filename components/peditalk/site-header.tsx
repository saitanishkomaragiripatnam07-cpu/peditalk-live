'use client'

import { useState } from 'react'
import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import { ArrowRight, BookOpen, ClipboardList, HeartPulse, HelpCircle, WalletCards, type LucideIcon } from 'lucide-react'
import { AccountButton } from './account-button'
import { LanguageToggle } from './language-toggle'
import { Logo } from './logo'
import { useAppNav, type ViewId } from './navigation-context'
import { replayTour } from './tour-overlay'
import { useLang, copy } from '@/lib/i18n'
import { cn } from '@/lib/utils'

const tabs: { id: ViewId; key: string; icon: LucideIcon }[] = [
  { id: 'pass', key: 'pass', icon: ClipboardList },
  { id: 'learn', key: 'learn', icon: BookOpen },
  { id: 'care', key: 'care', icon: HeartPulse },
  { id: 'wallet', key: 'wallet', icon: WalletCards },
]

function NavLinks({ active, layoutId, lang }: { active: ViewId; layoutId: string; lang: 'en' | 'es' }) {
  const { navigate } = useAppNav()
  return (
    <ul className="flex items-center gap-0.5">
      {tabs.map((tab) => {
        const isActive = active === tab.id
        return (
          <li key={tab.id} className="relative">
            <button
              type="button"
              onClick={() => navigate(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'relative z-10 block whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold transition-colors',
                isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {copy(lang, tab.key)}
            </button>
            {isActive && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-full bg-secondary"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              />
            )}
          </li>
        )
      })}
    </ul>
  )
}

export function SiteHeader() {
  const { view, navigate } = useAppNav()
  const { lang } = useLang()
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 24))

  return (
    <>
      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 26 }}
        className="sticky top-0 z-40 px-3 pt-3 sm:px-5"
      >
        <div
          className={cn(
            'mx-auto w-full max-w-6xl rounded-full border transition-all duration-300',
            scrolled || view !== 'home'
              ? 'border-border bg-card/85 shadow-lg shadow-foreground/5 backdrop-blur-xl'
              : 'border-transparent bg-transparent',
          )}
        >
          <div className="flex h-14 items-center justify-between gap-2 pl-3 pr-2 sm:pl-4">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault()
                navigate('home')
              }}
              aria-label="PediTalk home"
              className="shrink-0"
            >
              <Logo />
            </a>
            <nav aria-label="Main" className="hidden lg:block">
              <NavLinks active={view} layoutId="nav-pill" lang={lang} />
            </nav>
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <LanguageToggle compact />
              <button
                type="button"
                onClick={() => replayTour()}
                aria-label={copy(lang, 'tour')}
                title={copy(lang, 'tour')}
                className="flex size-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              >
                <HelpCircle className="size-4" aria-hidden="true" />
              </button>
              <span id="tour-sync" className="inline-flex">
                <AccountButton />
              </span>
              <motion.button
                type="button"
                onClick={() => navigate('pass')}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                className="group hidden h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-foreground pl-4 pr-3.5 text-sm font-semibold text-background xl:flex"
              >
                {copy(lang, 'makePass')}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Fixed 4-tab mobile bottom bar */}
      <nav
        aria-label="Main mobile"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/95 px-2 pb-[max(0.4rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-xl lg:hidden"
      >
        <ul className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {tabs.map((tab) => {
            const isActive = view === tab.id
            const Icon = tab.icon
            return (
              <li key={tab.id}>
                <button
                  type="button"
                  onClick={() => navigate(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex w-full flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5 text-[10px] font-bold transition-colors',
                    isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  <span className="max-w-full truncate">{copy(lang, tab.key)}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
