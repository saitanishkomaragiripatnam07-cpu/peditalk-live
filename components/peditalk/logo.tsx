'use client'

import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('size-9 shrink-0', className)}
      aria-hidden="true"
    >
      <rect width="512" height="512" rx="120" fill="#059669" />
      <rect x="16" y="16" width="480" height="480" rx="106" stroke="#34D399" strokeOpacity="0.35" strokeWidth="4" />
      <path
        d="M136 168C136 141.49 157.49 120 184 120H328C354.51 120 376 141.49 376 168V280C376 306.51 354.51 328 328 328H236L176 384V328H184C157.49 328 136 306.51 136 280V168Z"
        fill="#FAF8F5"
      />
      <path
        d="M178 228H214L234 184L266 268L288 214H334"
        stroke="#059669"
        strokeWidth="18"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="348" cy="156" r="18" fill="#F97316" />
    </svg>
  )
}

/** Animated logo used in the full-screen view transition overlay. */
export function AnimatedLogoMark({ className }: { className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.svg
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('size-20 shrink-0', className)}
      aria-hidden="true"
      initial={reduce ? false : { scale: 0.82, opacity: 0 }}
      animate={reduce ? undefined : { scale: [0.82, 1.04, 1], opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.rect
        width="512"
        height="512"
        rx="120"
        fill="#059669"
        initial={reduce ? false : { scale: 0.9 }}
        animate={reduce ? undefined : { scale: 1 }}
        transition={{ type: 'spring', stiffness: 240, damping: 18 }}
        style={{ transformOrigin: 'center' }}
      />
      <rect x="16" y="16" width="480" height="480" rx="106" stroke="#34D399" strokeOpacity="0.35" strokeWidth="4" />
      <motion.path
        d="M136 168C136 141.49 157.49 120 184 120H328C354.51 120 376 141.49 376 168V280C376 306.51 354.51 328 328 328H236L176 384V328H184C157.49 328 136 306.51 136 280V168Z"
        fill="#FAF8F5"
        initial={reduce ? false : { scale: 0.85, opacity: 0 }}
        animate={reduce ? undefined : { scale: 1, opacity: 1 }}
        transition={{ delay: 0.06, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'center' }}
      />
      <motion.path
        d="M178 228H214L234 184L266 268L288 214H334"
        stroke="#059669"
        strokeWidth="18"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        animate={reduce ? undefined : { pathLength: 1, opacity: 1 }}
        transition={{ delay: 0.12, duration: 0.42, ease: 'easeInOut' }}
      />
      <motion.circle
        cx="348"
        cy="156"
        r="18"
        fill="#F97316"
        initial={reduce ? false : { scale: 0 }}
        animate={reduce ? undefined : { scale: [0, 1.25, 1] }}
        transition={{ delay: 0.28, duration: 0.32, ease: 'easeOut' }}
        style={{ transformOrigin: '348px 156px' }}
      />
    </motion.svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="text-xl font-extrabold tracking-tight">
        Pedi<span className="text-primary">Talk</span>
      </span>
    </span>
  )
}
