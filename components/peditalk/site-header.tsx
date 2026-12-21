'use client'

import { useEffect, useState } from 'react'
import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { AccountButton } from './account-button'
import { Logo } from './logo'
import { cn } from '@/lib/utils'

const links = [
  { id: 'pass', label: 'Checkup Pass' },
  { id: 'guide', label: 'Body Guide' },
  { id: 'vitals', label: 'Vitals' },
  { id: 'quiz', label: 'Case Quiz' },
  { id: 'playbook', label: 'Playbook' },
  { id: 'saved', label: 'Saved' },
]

function useActiveSection() {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    for (const l of links) {
      const el = document.getElementById(l.id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [])
  return active
}

function NavLinks({ active, layoutId }: { active: string | null; layoutId: string }) {
  return (
    <ul className="flex items-center gap-0.5">
      {links.map((l) => {
        const isActive = active === l.id
        return (
          <li key={l.id} className="relative">
            <a
              href={`#${l.id}`}
              aria-current={isActive ? 'true' : undefined}
              className={cn(
                'relative z-10 block whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold transition-colors',
                isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {l.label}
            </a>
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
  const active = useActiveSection()
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 24))

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 220, damping: 26 }}
      className="sticky top-0 z-40 px-3 pt-3 sm:px-5"
    >
      <div
        className={cn(
          'mx-auto w-full max-w-6xl rounded-full border transition-all duration-300',
          scrolled
            ? 'border-border bg-card/85 shadow-lg shadow-foreground/5 backdrop-blur-xl'
            : 'border-transparent bg-transparent',
        )}
      >
        <div className="flex h-14 items-center justify-between gap-3 pl-3 pr-2 sm:pl-4">
          <a href="#top" aria-label="PediTalk home" className="shrink-0">
            <Logo />
          </a>
          <nav aria-label="Main" className="hidden lg:block">
            <NavLinks active={active} layoutId="nav-pill" />
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <AccountButton />
            <motion.a
              href="#pass"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              className="group hidden h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-foreground pl-4 pr-3.5 text-sm font-semibold text-background xl:flex"
            >
              Build Pass
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </motion.a>
          </div>
        </div>
      </div>
      <nav aria-label="Main mobile" className="mx-auto mt-2 max-w-6xl overflow-x-auto lg:hidden">
        <div className="w-max rounded-full border border-border bg-card/85 p-1 backdrop-blur-xl">
          <NavLinks active={active} layoutId="nav-pill-mobile" />
        </div>
      </nav>
    </motion.header>
  )
}
