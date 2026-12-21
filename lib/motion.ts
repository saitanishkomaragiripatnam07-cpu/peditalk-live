export const SPRING = { type: 'spring' as const, stiffness: 260, damping: 24 }

export const rise = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: SPRING },
}

export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}
