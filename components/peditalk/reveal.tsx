'use client'

import { motion } from 'motion/react'

export function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 48, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ type: 'spring', stiffness: 120, damping: 20 }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      variants={{ show: { transition: { staggerChildren: 0.08 } } }}
      className="mx-auto mb-10 flex max-w-3xl flex-col items-center gap-3 text-center"
    >
      <motion.p
        variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
        className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 font-mono text-xs font-semibold uppercase tracking-widest text-coral"
      >
        <span className="size-1.5 rounded-full bg-coral" aria-hidden="true" />
        {eyebrow}
      </motion.p>
      <motion.h2
        variants={{ hidden: { opacity: 0, y: 24, filter: 'blur(6px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)' } }}
        transition={{ type: 'spring', stiffness: 140, damping: 20 }}
        className="text-balance text-4xl font-extrabold tracking-tight sm:text-5xl"
      >
        {title}
      </motion.h2>
    </motion.div>
  )
}
